const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Review = require('../models/Review');
const ArtisanProfile = require('../models/ArtisanProfile');

jest.setTimeout(180000);
process.env.JWT_SECRET = 'testsecret';

let mongoServer;

beforeAll(async () => {
    // Start in-memory MongoDB server
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.disconnect(); // Disconnect existing connection if any
    await mongoose.connect(uri);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe('KalaKrit API End-to-End Tests', () => {
    let customerToken;
    let customerId;
    let artisanToken;
    let artisanId;
    let categoryId;
    let productId;
    let orderId;

    describe('Authentication Routes', () => {
        it('should register a new customer', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'Customer Test',
                    email: 'customer@test.com',
                    password: 'password123',
                    role: 'CUSTOMER'
                });
            console.log("REGISTER RESPONSE:", res.body);
            expect(res.statusCode).toEqual(201);
            expect(res.body.success).toBe(true);
            expect(res.body.token).toBeDefined();
            customerToken = res.body.token;
            customerId = res.body.user.id || res.body.user._id;
        });

        it('should register a new artisan', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'Artisan Test',
                    email: 'artisan@test.com',
                    password: 'password123',
                    role: 'ARTISAN'
                });
            expect(res.statusCode).toEqual(201);
            expect(res.body.success).toBe(true);
            expect(res.body.token).toBeDefined();
            artisanToken = res.body.token;
            artisanId = res.body.user.id || res.body.user._id;

            // Update their profile so average rating rollups don't fail
            await ArtisanProfile.findOneAndUpdate(
                { user: artisanId },
                {
                    craftCategory: 'Pottery',
                    location: 'Jaipur',
                    bio: 'Experienced blue potter.'
                },
                { upsert: true }
            );
        });

        it('should login the registered customer', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'customer@test.com',
                    password: 'password123'
                });
            expect(res.statusCode).toEqual(200);
            expect(res.body.success).toBe(true);
            expect(res.body.token).toBeDefined();
        });
    });

    describe('Product and Category Routes', () => {
        it('should create a new category', async () => {
            const category = await Category.create({
                name: 'Pottery',
                description: 'Clay pots'
            });
            categoryId = category._id;
            expect(categoryId).toBeDefined();
        });

        it('should allow an artisan to create a product', async () => {
            const res = await request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${artisanToken}`)
                .send({
                    title: 'Clay Pot',
                    description: 'Handmade clay pot.',
                    price: 500,
                    category: categoryId,
                    craftType: 'Terracotta',
                    materials: ['Clay'],
                    stock: 10,
                    images: ['https://example.com/pot.jpg']
                });
            expect(res.statusCode).toEqual(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.title).toEqual('Clay Pot');
            productId = res.body.data._id;
        });

        it('should reject product creation from a customer role', async () => {
            const res = await request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    title: 'Illegal Pot',
                    description: 'Should fail.',
                    price: 200,
                    category: categoryId,
                    craftType: 'Terracotta',
                    materials: ['Clay'],
                    stock: 5,
                    images: ['https://example.com/pot.jpg']
                });
            expect(res.statusCode).toEqual(403);
        });
    });

    describe('Cart Routes', () => {
        it('should add a product to the customer cart', async () => {
            const res = await request(app)
                .post('/api/cart')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    productId,
                    qty: 2
                });
            expect(res.statusCode).toEqual(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.items.length).toEqual(1);
            expect(res.body.data.items[0].qty).toEqual(2);
        });

        it('should retrieve the customer cart', async () => {
            const res = await request(app)
                .get('/api/cart')
                .set('Authorization', `Bearer ${customerToken}`);
            expect(res.statusCode).toEqual(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.items.length).toEqual(1);
        });
    });

    describe('Wishlist Routes', () => {
        it('should add a product to the customer wishlist', async () => {
            const res = await request(app)
                .post('/api/wishlist')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({ productId });
            expect(res.statusCode).toEqual(200);
            expect(res.body.success).toBe(true);
        });

        it('should list items in the wishlist', async () => {
            const res = await request(app)
                .get('/api/wishlist')
                .set('Authorization', `Bearer ${customerToken}`);
            expect(res.statusCode).toEqual(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.length).toEqual(1);
        });
    });

    describe('Order and Purchase Flow', () => {
        it('should place an order and decrement stock', async () => {
            const res = await request(app)
                .post('/api/orders')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    orderItems: [{
                        name: 'Clay Pot',
                        qty: 2,
                        image: 'https://example.com/pot.jpg',
                        price: 500,
                        product: productId
                    }],
                    shippingAddress: {
                        address: '104 Johari Bazaar',
                        city: 'Jaipur',
                        pincode: '302003',
                        state: 'Rajasthan'
                    },
                    paymentMethod: 'MockCard',
                    itemsPrice: 1000,
                    taxPrice: 50,
                    shippingPrice: 150,
                    totalPrice: 1200,
                    artisan: artisanId
                });
            expect(res.statusCode).toEqual(201);
            expect(res.body.success).toBe(true);
            orderId = res.body.data._id;

            // Verify stock dropped from 10 to 8
            const product = await Product.findById(productId);
            expect(product.stock).toEqual(8);
        });

        it('should allow the artisan to mark the order as DELIVERED', async () => {
            const res = await request(app)
                .put(`/api/orders/${orderId}/status`)
                .set('Authorization', `Bearer ${artisanToken}`)
                .send({ status: 'DELIVERED' });
            expect(res.statusCode).toEqual(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.status).toEqual('DELIVERED');
        });
    });

    describe('Reviews and Rating Rollups', () => {
        it('should allow customer to submit a review for the delivered product', async () => {
            const res = await request(app)
                .post('/api/reviews')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    product: productId,
                    rating: 5,
                    text: 'Incredible clay pottery!'
                });
            expect(res.statusCode).toEqual(201);
            expect(res.body.success).toBe(true);

            // Verify rating rolled up on Product
            const product = await Product.findById(productId);
            expect(product.totalReviews).toEqual(1);
            expect(product.averageRating).toEqual(5);

            // Verify rating rolled up on Artisan Profile
            const profile = await ArtisanProfile.findOne({ user: artisanId });
            expect(profile.totalReviews).toEqual(1);
            expect(profile.averageRating).toEqual(5);
        });

        it('should block customer from reviewing products they did not buy', async () => {
            // Create a third product not in the order
            const otherProduct = await Product.create({
                artisan: artisanId,
                title: 'Other Pot',
                description: 'Unbought pot.',
                price: 300,
                category: categoryId,
                craftType: 'Terracotta',
                materials: ['Clay'],
                stock: 5,
                images: ['https://example.com/other.jpg']
            });

            const res = await request(app)
                .post('/api/reviews')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    product: otherProduct._id,
                    rating: 4,
                    text: 'Looks nice but did not buy.'
                });
            expect(res.statusCode).toEqual(400);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toContain('You can only review products you have purchased');
        });
    });
});
