import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';

// Hermetic partial mock for PrismaClient preserving Enums (Role, ProductStatus, etc.)
vi.mock('@prisma/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@prisma/client')>();
  const mPrisma = {
    category: {
      findMany: vi.fn().mockResolvedValue([
        { id: 'cat-1', name: 'Wooden Toys', slug: 'wooden-toys', _count: { products: 12 } },
        { id: 'cat-2', name: 'Pottery', slug: 'pottery', _count: { products: 8 } },
      ]),
    },
    $queryRaw: vi.fn().mockResolvedValue([{ 1: 1 }]),
  };
  return {
    ...actual,
    PrismaClient: vi.fn(() => mPrisma),
  };
});

import { createApp } from '../src/app';

const app = createApp();

describe('Backend API Core Routes', () => {
  it('GET /api/health returns health status payload', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body).toHaveProperty('service', 'kalakrit-commerce-backend');
    expect(res.body).toHaveProperty('status');
    expect(res.body).toHaveProperty('database');
  });

  it('GET /api/categories returns a list of categories', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(2);
  });

  it('GET /api/categories/pricing-config returns centralized pricing configuration', async () => {
    const res = await request(app).get('/api/categories/pricing-config');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('labourRateInr');
    expect(typeof res.body.data.labourRateInr).toBe('number');
  });

  it('POST /api/auth/login rejects requests missing credentials with HTTP 400', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
