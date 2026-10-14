import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = createApp();

describe('Phase 1 — Complete Artisan & Product Workflow', () => {
  const timestamp = Date.now();
  const artisanEmail = `artisan_${timestamp}@kalakrit.in`;
  const customerEmail = `customer_${timestamp}@kalakrit.in`;
  const password = 'SecurePassword123!';

  let artisanToken: string;
  let customerToken: string;
  let categoryId: string;
  let createdProductId: string;

  beforeAll(async () => {
    // Ensure category exists
    const category = await prisma.category.findFirst({
      where: { slug: 'channapatna-toys' },
    });
    if (category) {
      categoryId = category.id;
    } else {
      const created = await prisma.category.create({
        data: {
          name: 'Channapatna Wooden Toys',
          slug: 'channapatna-toys',
          description: 'Traditional lacquerware craft from Karnataka',
        },
      });
      categoryId = created.id;
    }
  });

  it('1. Registers an artisan with craft profile details', async () => {
    const res = await request(app)
      .post('/api/auth/register/artisan')
      .send({
        email: artisanEmail,
        password,
        fullName: 'Rameshwaram Gowda',
        phone: '+91 9845012345',
        craftTitle: 'Master Lacquerware Craftsman',
        bio: 'Inherited fourth-generation lacquered wooden toy craftsmanship from Channapatna.',
        region: 'Channapatna',
        state: 'Karnataka',
        languagesSpoken: ['Kannada', 'English'],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
    expect(res.body.data.user).toHaveProperty('role', 'ARTISAN');
    expect(res.body.data.user.artisanProfile).toHaveProperty('craftTitle', 'Master Lacquerware Craftsman');
    expect(res.body.data.user.artisanProfile).toHaveProperty('region', 'Channapatna');

    artisanToken = res.body.data.token;
  });

  it('2. Prevents duplicate registration with the same email', async () => {
    const res = await request(app)
      .post('/api/auth/register/artisan')
      .send({
        email: artisanEmail,
        password,
        fullName: 'Duplicate Artisan',
        craftTitle: 'Toy Maker',
        bio: 'Duplicate test bio description.',
        region: 'Channapatna',
        state: 'Karnataka',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/already exists/i);
  });

  it('3. Authenticates artisan via login', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: artisanEmail,
        password,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
    expect(res.body.data.user.email).toBe(artisanEmail);
    expect(res.body.data.user.role).toBe('ARTISAN');
  });

  it('4. Registers a customer and verifies role separation', async () => {
    const res = await request(app)
      .post('/api/auth/register/customer')
      .send({
        email: customerEmail,
        password,
        fullName: 'Ananya Deshmukh',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('CUSTOMER');

    customerToken = res.body.data.token;
  });

  it('5. Retrieves the authenticated artisan profile', async () => {
    const res = await request(app)
      .get('/api/artisan/profile')
      .set('Authorization', `Bearer ${artisanToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.craftTitle).toBe('Master Lacquerware Craftsman');
    expect(res.body.data.languagesSpoken).toContain('Kannada');
  });

  it('6. Blocks customer from creating products (RBAC enforcement)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        title: 'Unauthorized Craft Item',
        description: 'Attempting to create product as customer without artisan role',
        price: 999,
        stockQuantity: 10,
        categoryId,
        materials: ['Clay'],
        originState: 'Karnataka',
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/Forbidden/i);
  });

  it('7. Rejects product creation with invalid data (Zod validation)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${artisanToken}`)
      .send({
        title: 'AB', // Less than 3 chars
        price: -50,  // Negative price
        categoryId,
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toHaveProperty('details');
  });

  it('8. Artisan successfully creates an authentic product in PostgreSQL', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${artisanToken}`)
      .send({
        title: 'Handcrafted Channapatna Lacquered Nesting Dolls',
        description:
          'Set of 5 traditional nesting dolls turned on a manual lathe using seasoned Wrightia tinctoria wood and natural vegetable lacquer dyes.',
        price: 1850,
        stockQuantity: 12,
        categoryId,
        materials: ['Hale Wood', 'Natural Vegetable Lacquer', 'Kalyana Clay'],
        originState: 'Karnataka',
        dimensions: '18cm height, 8cm base',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.title).toBe('Handcrafted Channapatna Lacquered Nesting Dolls');
    expect(Number(res.body.data.price)).toBe(1850);
    expect(res.body.data.stockQuantity).toBe(12);
    expect(res.body.data.materials).toContain('Hale Wood');
    expect(res.body.data.artisan.user.fullName).toBe('Rameshwaram Gowda');

    createdProductId = res.body.data.id;
  });

  it('9. Retrieves product on Explore page with pagination and filters', async () => {
    const res = await request(app)
      .get('/api/products')
      .query({ category: 'channapatna-toys', limit: 10 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('products');
    expect(res.body.data).toHaveProperty('pagination');
    expect(res.body.data.pagination.total).toBeGreaterThanOrEqual(1);

    const found = res.body.data.products.find((p: any) => p.id === createdProductId);
    expect(found).toBeDefined();
    expect(found.title).toBe('Handcrafted Channapatna Lacquered Nesting Dolls');
    expect(found.artisan.region).toBe('Channapatna');
  });

  it('10. Retrieves product details by ID', async () => {
    const res = await request(app).get(`/api/products/${createdProductId}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(createdProductId);
    expect(res.body.data.originState).toBe('Karnataka');
    expect(res.body.data.category.slug).toBe('channapatna-toys');
  });

  it('11. Owner artisan updates product inventory and price', async () => {
    const res = await request(app)
      .put(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${artisanToken}`)
      .send({
        price: 1950,
        stockQuantity: 15,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Number(res.body.data.price)).toBe(1950);
    expect(res.body.data.stockQuantity).toBe(15);
  });

  it('12. Blocks another user from updating product (Ownership enforcement)', async () => {
    const res = await request(app)
      .put(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        price: 100,
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('13. Confirms product persists in persistent PostgreSQL storage', async () => {
    // Direct database query verifies data is saved in PostgreSQL tables
    const dbProduct = await prisma.product.findUnique({
      where: { id: createdProductId },
      include: { artisan: true, category: true },
    });

    expect(dbProduct).not.toBeNull();
    expect(dbProduct?.title).toBe('Handcrafted Channapatna Lacquered Nesting Dolls');
    expect(Number(dbProduct?.price)).toBe(1950);
    expect(dbProduct?.stockQuantity).toBe(15);
  });
});
