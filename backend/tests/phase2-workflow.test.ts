import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = createApp();

describe('Phase 2 — Customer Marketplace, Cart, Checkout & Reviews', () => {
  const timestamp = Date.now();
  const artisanEmail = `artisan_p2_${timestamp}@kalakrit.in`;
  const customerEmail = `customer_p2_${timestamp}@kalakrit.in`;
  const password = 'SecurePassword123!';

  let customerToken: string;
  let artisanToken: string;
  let productId: string;
  let categoryId: string;
  const initialStock = 10;
  const productPrice = 850.0;

  beforeAll(async () => {
    // 1. Ensure category exists
    let category = await prisma.category.findFirst({
      where: { slug: 'channapatna-toys' },
    });
    if (!category) {
      category = await prisma.category.create({
        data: {
          name: 'Channapatna Wooden Toys',
          slug: 'channapatna-toys',
          description: 'Traditional lacquerware craft from Karnataka',
        },
      });
    }
    categoryId = category.id;

    // 2. Register artisan
    const artisanRes = await request(app)
      .post('/api/auth/register/artisan')
      .send({
        email: artisanEmail,
        password,
        fullName: 'Devraj Toys',
        phone: '+91 9888877777',
        craftTitle: 'Toy Master',
        bio: 'Lacquerware expert',
        region: 'Ramanagara',
        state: 'Karnataka',
        languagesSpoken: ['Kannada', 'Hindi'],
      });
    artisanToken = artisanRes.body.data.token;

    // 3. Create active product with initial stock
    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${artisanToken}`)
      .send({
        title: 'Authentic Channapatna Rocking Horse',
        description: 'Naturally dyed wooden rocking horse made with organic vegetable dyes.',
        price: productPrice,
        stockQuantity: initialStock,
        categoryId,
        materials: ['Aale Mara Wood', 'Vegetable Lacquer Dyes'],
        originState: 'Karnataka',
        dimensions: '20 x 15 x 8 cm',
      });
    productId = prodRes.body.data.id;

    // 4. Register customer
    const custRes = await request(app)
      .post('/api/auth/register/customer')
      .send({
        email: customerEmail,
        password,
        fullName: 'Ananya Sharma',
      });
    customerToken = custRes.body.data.token;
  });

  it('1. Customer adds product to shopping cart', async () => {
    const res = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        productId,
        quantity: 2,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.cartItem).toHaveProperty('quantity', 2);
  });

  it('2. Customer retrieves their cart with populated product details', async () => {
    const res = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.cart.items.length).toBeGreaterThanOrEqual(1);
    const item = res.body.data.cart.items.find((i: { productId: string }) => i.productId === productId);
    expect(item).toBeDefined();
    expect(item.quantity).toBe(2);
    expect(item.product.title).toBe('Authentic Channapatna Rocking Horse');
  });

  it('3. Rejects adding quantity that exceeds available stock', async () => {
    const res = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        productId,
        quantity: 50, // exceeds initialStock 10
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toContain('exceed available stock');
  });

  it('4. Updates cart item quantity safely', async () => {
    const cartRes = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`);
    const cartItem = cartRes.body.data.cart.items.find((i: { productId: string }) => i.productId === productId);

    const res = await request(app)
      .patch(`/api/cart/items/${cartItem.id}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ quantity: 3 });

    expect(res.status).toBe(200);
    expect(res.body.data.cartItem.quantity).toBe(3);
  });

  it('5. Places an order with atomic stock deduction and calculated tax/shipping', async () => {
    const orderQuantity = 3;
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ productId, quantity: orderQuantity }],
        shippingAddress: '42 Heritage Lane, Indiranagar, Bengaluru, Karnataka 560038',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    const order = res.body.data.order;
    expect(order.items.length).toBe(1);
    expect(order.items[0].quantity).toBe(orderQuantity);

    // Verify subtotal, tax (5%), and shipping
    const expectedSubtotal = productPrice * orderQuantity; // 2550
    const expectedTax = Math.round(expectedSubtotal * 0.05 * 100) / 100; // 127.50
    const expectedShipping = expectedSubtotal >= 1000 ? 0 : 100; // 0
    const expectedTotal = expectedSubtotal + expectedTax + expectedShipping; // 2677.50

    expect(parseFloat(order.totalAmount)).toBeCloseTo(expectedTotal, 1);
    expect(order.payment).toBeDefined();

    if (res.body.data.razorpay) {
      expect(order.status).toBe('PENDING');
      expect(order.payment.status).toBe('PENDING');

      // Verify payment through verify-razorpay with HMAC-SHA256 signature
      const crypto = await import('crypto');
      const { config } = await import('../src/config/index.js');
      const rzpOrderId = res.body.data.razorpay.orderId;
      const rzpPaymentId = `pay_test_${Date.now()}`;
      const signature = crypto
        .createHmac('sha256', config.razorpay.keySecret)
        .update(`${rzpOrderId}|${rzpPaymentId}`)
        .digest('hex');

      const verifyRes = await request(app)
        .post('/api/orders/verify-razorpay')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          orderId: order.id,
          razorpayOrderId: rzpOrderId,
          razorpayPaymentId: rzpPaymentId,
          razorpaySignature: signature,
        });

      expect(verifyRes.status).toBe(200);
      expect(verifyRes.body.success).toBe(true);
      expect(verifyRes.body.data.order.status).toBe('CONFIRMED');
      expect(verifyRes.body.data.order.payment.status).toBe('SUCCESS');
    } else {
      expect(order.status).toBe('CONFIRMED');
      expect(order.payment.status).toBe('DEMO_RECORDED');
    }

    // Verify inventory deduction in PostgreSQL
    const updatedProduct = await prisma.product.findUnique({
      where: { id: productId },
    });
    expect(updatedProduct?.stockQuantity).toBe(initialStock - orderQuantity);

    // Verify item was removed from user cart
    const cartCheck = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`);
    const remainingInCart = cartCheck.body.data.cart.items.find(
      (i: { productId: string }) => i.productId === productId
    );
    expect(remainingInCart).toBeUndefined();
  });

  it('6. Rejects order placement when requested stock exceeds remaining inventory', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ productId, quantity: 20 }], // only 7 left
        shippingAddress: '12 Temple Street, Mysuru',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toContain('Insufficient stock');
  });

  it('7. Retrieves customer order history', async () => {
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.orders.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.orders[0]).toHaveProperty('totalAmount');
    expect(res.body.data.orders[0]).toHaveProperty('payment');
  });

  it('8. Customer submits authentic product review with rating and comment', async () => {
    const res = await request(app)
      .post(`/api/products/${productId}/reviews`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        rating: 5,
        comment: 'Exquisite handcrafted toy! The natural lacquer finish is completely safe for children and beautifully made.',
      });

    expect([200, 201]).toContain(res.status);
    expect(res.body.success).toBe(true);
    expect(res.body.data.review.rating).toBe(5);
    expect(res.body.data.review.comment).toContain('natural lacquer finish');
  });

  it('9. Retrieves public product reviews and verified aggregated ratings', async () => {
    const res = await request(app)
      .get(`/api/products/${productId}/reviews`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.reviews.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.stats.averageRating).toBe(5);
    expect(res.body.data.stats.count).toBeGreaterThanOrEqual(1);
  });
});
