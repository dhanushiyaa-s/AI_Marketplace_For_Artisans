import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Health Check API', () => {
  const app = createApp();

  it('responds with 503 or 200 reflecting honest database connectivity without crashing', async () => {
    const res = await request(app).get('/api/health');
    expect([200, 503]).toContain(res.status);
    expect(res.body).toHaveProperty('service', 'kalakrit-commerce-backend');
    expect(res.body).toHaveProperty('database');
    expect(res.body.database).toHaveProperty('provider', 'postgresql');
    expect(['connected', 'disconnected']).toContain(res.body.database.status);
    expect(res.body).toHaveProperty('uptimeSeconds');
  });

  it('returns structured 404 for non-existent routes', async () => {
    const res = await request(app).get('/api/non-existent-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toHaveProperty('statusCode', 404);
  });
});
