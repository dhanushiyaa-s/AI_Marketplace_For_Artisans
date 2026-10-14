import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { PrismaClient, Role, ProductStatus } from '@prisma/client';
import { hashPassword } from '../src/utils/password.js';
import { signToken } from '../src/utils/jwt.js';

const prisma = new PrismaClient();
const app = createApp();

describe('Phase 5 — Admin Dashboard, Moderation & Strict RBAC Enforcement', () => {
  const timestamp = Date.now();
  const adminEmail = `admin_p5_${timestamp}@kalakrit.in`;
  const artisanEmail = `artisan_p5_${timestamp}@kalakrit.in`;
  const customerEmail = `customer_p5_${timestamp}@kalakrit.in`;
  const password = 'SecurePassword123!';

  let adminToken: string;
  let artisanToken: string;
  let customerToken: string;
  let artisanProfileId: string;
  let productId: string;
  let reviewId: string;

  beforeAll(async () => {
    // 1. Create ADMIN user directly in DB
    const adminHash = await hashPassword(password);
    const adminUser = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: adminHash,
        fullName: 'Admin Commissioner',
        role: Role.ADMIN,
      },
    });
    adminToken = signToken({
      userId: adminUser.id,
      email: adminUser.email,
      role: Role.ADMIN,
    });

    // 2. Register ARTISAN
    const artisanRes = await request(app)
      .post('/api/auth/register/artisan')
      .send({
        email: artisanEmail,
        password,
        fullName: 'Bidri Master Qasim',
        phone: '+91 9900011223',
        craftTitle: 'Master Bidri Metal Inlayer',
        bio: 'Preserving ancient zinc-copper metallurgy and pure silver sheet inlay.',
        region: 'Bidar',
        state: 'Karnataka',
        languagesSpoken: ['Kannada', 'Hindi'],
      });
    artisanToken = artisanRes.body.data.token;
    artisanProfileId = artisanRes.body.data.user.artisanProfile.id;

    // Ensure category exists
    let category = await prisma.category.findFirst({ where: { slug: 'bidriware' } });
    if (!category) {
      category = await prisma.category.create({
        data: {
          name: 'Bidriware Metalcraft',
          slug: 'bidriware',
          description: 'Zinc and silver inlay metal art',
        },
      });
    }

    // 3. Create Product
    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${artisanToken}`)
      .send({
        title: 'Bidriware Silver Inlay Hookah Base',
        description: 'Exquisite 16th century Bidar craft piece with pure silver wire.',
        price: 3200,
        stockQuantity: 5,
        categoryId: category.id,
        materials: ['Zinc-Copper Alloy', 'Pure Silver'],
        originState: 'Karnataka',
      });
    productId = prodRes.body.data.id;

    // 4. Register Customer & Submit Review
    const custRes = await request(app)
      .post('/api/auth/register/customer')
      .send({
        email: customerEmail,
        password,
        fullName: 'Kavita Rao',
      });
    customerToken = custRes.body.data.token;

    const revRes = await request(app)
      .post(`/api/products/${productId}/reviews`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        rating: 4,
        comment: 'Authentic Bidar work. The silver inlay work is flawless.',
      });
    reviewId = revRes.body.data.review.id;
  });

  it('1. Blocks unauthenticated access to admin endpoints (401)', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('2. Blocks Customer from accessing admin endpoints (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/Forbidden/i);
  });

  it('3. Blocks Artisan from accessing admin endpoints (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${artisanToken}`);
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/Forbidden/i);
  });

  it('4. Allows Admin to retrieve real aggregated marketplace metrics from PostgreSQL', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const stats = res.body.data.stats;
    expect(stats.totalArtisans).toBeGreaterThanOrEqual(1);
    expect(stats.totalProducts).toBeGreaterThanOrEqual(1);
    expect(stats).toHaveProperty('gmv');
    expect(stats).toHaveProperty('totalOrders');
  });

  it('5. Admin lists artisans and verifies an artisan profile', async () => {
    const listRes = await request(app)
      .get('/api/admin/artisans')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.artisans.length).toBeGreaterThanOrEqual(1);

    // Verify artisan
    const verifyRes = await request(app)
      .patch(`/api/admin/artisans/${artisanProfileId}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isVerified: true });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.success).toBe(true);
    expect(verifyRes.body.data.artisan.isVerified).toBe(true);

    // Confirm in PostgreSQL
    const dbArtisan = await prisma.artisanProfile.findUnique({
      where: { id: artisanProfileId },
    });
    expect(dbArtisan?.isVerified).toBe(true);
  });

  it('6. Admin updates product status (Moderation)', async () => {
    const res = await request(app)
      .patch(`/api/admin/products/${productId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: ProductStatus.ARCHIVED });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.product.status).toBe('ARCHIVED');

    // Confirm in DB
    const dbProduct = await prisma.product.findUnique({ where: { id: productId } });
    expect(dbProduct?.status).toBe(ProductStatus.ARCHIVED);
  });

  it('7. Admin moderates customer review and unpublishes non-compliant feedback', async () => {
    const modRes = await request(app)
      .patch(`/api/admin/reviews/${reviewId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isApproved: false });

    expect(modRes.status).toBe(200);
    expect(modRes.body.success).toBe(true);
    expect(modRes.body.data.review.isApproved).toBe(false);

    // Public review endpoint should now hide unapproved review
    const pubRes = await request(app).get(`/api/products/${productId}/reviews`);
    expect(pubRes.status).toBe(200);
    const hidden = pubRes.body.data.reviews.find((r: { id: string }) => r.id === reviewId);
    expect(hidden).toBeUndefined();
  });
});
