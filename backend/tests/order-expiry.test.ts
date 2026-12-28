import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { config } from '../src/config/index.js';

// Hermetic partial mock for PrismaClient
vi.mock('@prisma/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@prisma/client')>();
  const mPrisma = {
    order: {
      findMany: vi.fn().mockResolvedValue([]),
      update: vi.fn().mockResolvedValue({ id: 'ord-1', status: 'CANCELLED' }),
    },
    $transaction: vi.fn().mockImplementation(async (callback) => {
      return callback(mPrisma);
    }),
    $queryRaw: vi.fn().mockResolvedValue([{ 1: 1 }]),
  };
  return {
    ...actual,
    PrismaClient: vi.fn(() => mPrisma),
  };
});

import { createApp } from '../src/app.js';
import {
  runOrderExpirySweep,
  startOrderExpiryScheduler,
  stopOrderExpiryScheduler,
} from '../src/services/order-expiry.scheduler.js';

const app = createApp();

describe('Automated Order Expiry & Stock Restoration System', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    stopOrderExpiryScheduler();
  });

  it('rejects unauthenticated public calls to POST /api/orders/expire-stale with HTTP 401', async () => {
    const res = await request(app).post('/api/orders/expire-stale');
    expect(res.status).toBe(401);
  });

  it('allows authorized internal calls with valid X-Internal-API-Key', async () => {
    const res = await request(app)
      .post('/api/orders/expire-stale')
      .set('X-Internal-API-Key', config.internalApiKey);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('expiredCount');
  });

  it('runOrderExpirySweep executes cleanly and returns integer count', async () => {
    const count = await runOrderExpirySweep();
    expect(typeof count).toBe('number');
    expect(count).toBeGreaterThanOrEqual(0);
  });

  it('starts and stops background order expiry scheduler cleanly', () => {
    const timer = startOrderExpiryScheduler(60000);
    expect(timer).toBeDefined();
    expect(typeof timer).toBe('object');

    stopOrderExpiryScheduler();
  });
});
