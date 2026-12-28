import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { Role, NotificationType } from '@prisma/client';
import { signToken } from '../src/utils/jwt.js';

// Hermetic partial mock for PrismaClient
vi.mock('@prisma/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@prisma/client')>();
  const mockNotifications = [
    {
      id: 'notif-1',
      userId: 'test-user-1',
      title: 'Listing Approved & Published',
      message: 'Your craft has been published to the marketplace.',
      type: 'PRODUCT_APPROVED',
      isRead: false,
      metadata: null,
      createdAt: new Date(),
    },
    {
      id: 'notif-2',
      userId: 'test-user-1',
      title: 'New Craft Order Received!',
      message: 'An order was placed for your wooden toy.',
      type: 'ORDER_PLACED',
      isRead: true,
      metadata: null,
      createdAt: new Date(),
    },
  ];

  const mPrisma = {
    notification: {
      findMany: vi.fn().mockResolvedValue(mockNotifications),
      count: vi.fn().mockImplementation(({ where }) => {
        if (where?.isRead === false) return Promise.resolve(1);
        return Promise.resolve(2);
      }),
      create: vi.fn().mockImplementation(({ data }) =>
        Promise.resolve({
          id: 'notif-new',
          ...data,
          isRead: false,
          createdAt: new Date(),
        })
      ),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
    $queryRaw: vi.fn().mockResolvedValue([{ 1: 1 }]),
  };

  return {
    ...actual,
    PrismaClient: vi.fn(() => mPrisma),
  };
});

import { createApp } from '../src/app.js';
import { NotificationService } from '../src/services/notification.service.js';

const app = createApp();

describe('Notification System API & Service', () => {
  const userToken = signToken({
    userId: 'test-user-1',
    role: Role.ARTISAN,
    email: 'artisan@kalakrit.in',
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with HTTP 401', async () => {
    const res = await request(app).get('/api/notifications');
    expect(res.status).toBe(401);
  });

  it('retrieves user notifications with unread count for authenticated session', async () => {
    const res = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.notifications)).toBe(true);
    expect(res.body.data.total).toBe(2);
    expect(res.body.data.unreadCount).toBe(1);
  });

  it('retrieves unread notification count via GET /api/notifications/unread-count', async () => {
    const res = await request(app)
      .get('/api/notifications/unread-count')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.unreadCount).toBe(1);
  });

  it('marks a notification as read via PATCH /api/notifications/:id/read', async () => {
    const res = await request(app)
      .patch('/api/notifications/notif-1/read')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('marks all notifications as read via PATCH /api/notifications/read-all', async () => {
    const res = await request(app)
      .patch('/api/notifications/read-all')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('NotificationService.createNotification dispatches notification records', async () => {
    const notif = await NotificationService.createNotification({
      userId: 'test-user-1',
      title: 'Order Completed',
      message: 'Your payout is scheduled.',
      type: NotificationType.GENERAL,
    });

    expect(notif).not.toBeNull();
    expect(notif?.id).toBe('notif-new');
    expect(notif?.title).toBe('Order Completed');
  });
});
