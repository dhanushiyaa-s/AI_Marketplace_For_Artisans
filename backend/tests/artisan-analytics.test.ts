import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { Role } from '@prisma/client';
import { signToken } from '../src/utils/jwt.js';

// Hermetic partial mock for PrismaClient
vi.mock('@prisma/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@prisma/client')>();
  const mPrisma = {
    artisanProfile: {
      findUnique: vi.fn().mockImplementation(({ where }) => {
        if (where.userId === 'artisan-user-1') {
          return Promise.resolve({
            id: 'artisan-prof-1',
            userId: 'artisan-user-1',
            craftTitle: 'Master Wood Turner',
            region: 'Channapatna',
            state: 'Karnataka',
            user: { fullName: 'Ramesh Gowda' },
          });
        }
        return Promise.resolve(null);
      }),
    },
    product: {
      count: vi.fn().mockImplementation(({ where }) => {
        if (where.status === 'PUBLISHED') return Promise.resolve(6);
        if (where.moderationStatus === 'NEEDS_REVIEW') return Promise.resolve(1);
        return Promise.resolve(7);
      }),
    },
    orderItem: {
      findMany: vi.fn().mockResolvedValue([
        {
          id: 'item-1',
          quantity: 2,
          unitPrice: 1450,
          subtotal: 2900,
          order: {
            id: 'ord-101',
            createdAt: new Date(),
            status: 'PAID',
            shippingAddress: 'Indiranagar, Bengaluru, Karnataka',
          },
          product: {
            id: 'prod-1',
            title: 'Channapatna Wooden Peacock Toy',
            price: 1450,
          },
        },
      ]),
    },
    $queryRaw: vi.fn().mockResolvedValue([{ 1: 1 }]),
  };

  return {
    ...actual,
    PrismaClient: vi.fn(() => mPrisma),
  };
});

import { createApp } from '../src/app.js';

const app = createApp();

describe('Artisan Dashboard Analytics API', () => {
  const artisanToken = signToken({
    userId: 'artisan-user-1',
    role: Role.ARTISAN,
    email: 'artisan@kalakrit.in',
  });

  const customerToken = signToken({
    userId: 'customer-user-1',
    role: Role.CUSTOMER,
    email: 'customer@kalakrit.in',
  });

  it('rejects unauthenticated requests with HTTP 401', async () => {
    const res = await request(app).get('/api/artisan/dashboard-stats');
    expect(res.status).toBe(401);
  });

  it('rejects non-artisan roles with HTTP 403 Forbidden', async () => {
    const res = await request(app)
      .get('/api/artisan/dashboard-stats')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(403);
  });

  it('returns aggregated analytics for authenticated artisan', async () => {
    const res = await request(app)
      .get('/api/artisan/dashboard-stats')
      .set('Authorization', `Bearer ${artisanToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const stats = res.body.data;
    expect(stats).toHaveProperty('todaySales');
    expect(stats).toHaveProperty('weeklySales');
    expect(stats).toHaveProperty('totalRevenue');
    expect(stats).toHaveProperty('activeListingsCount');
    expect(stats).toHaveProperty('ordersToPackCount');
    expect(stats).toHaveProperty('ordersToPack');

    expect(stats.todaySales).toBe(2900);
    expect(stats.activeListingsCount).toBe(6);
    expect(stats.ordersToPackCount).toBe(1);
    expect(stats.ordersToPack[0].orderShortId).toBe('KK-ORD-10');
    expect(stats.ordersToPack[0].productTitle).toBe('Channapatna Wooden Peacock Toy');
  });
});
