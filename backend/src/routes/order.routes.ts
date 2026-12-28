import { Router, Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { createOrderSchema, verifyCashfreePaymentSchema } from '../schemas/order.schemas.js';
import { config } from '../config/index.js';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  verifyCashfreePayment,
  cancelOrder,
  expireStaleOrders,
} from '../controllers/order.controller.js';

const router = Router();

// Gated order expiry sweep: requires ADMIN role session OR matching internal service key
const requireAdminOrInternalKey = (req: Request, res: Response, next: NextFunction) => {
  const internalKey = req.headers['x-internal-api-key'];
  if (internalKey && internalKey === config.internalApiKey) {
    return next();
  }
  return authenticate(req, res, () => {
    return requireRole(Role.ADMIN)(req, res, next);
  });
};

// Order creation and customer purchase flows strictly require CUSTOMER role
router.post('/', authenticate, requireRole(Role.CUSTOMER), validateRequest(createOrderSchema), createOrder);
router.post(
  '/verify-cashfree',
  authenticate,
  requireRole(Role.CUSTOMER),
  validateRequest(verifyCashfreePaymentSchema),
  verifyCashfreePayment
);
router.post('/expire-stale', requireAdminOrInternalKey, expireStaleOrders);
router.post('/:id/cancel', authenticate, requireRole(Role.CUSTOMER), cancelOrder);
router.get('/', authenticate, requireRole(Role.CUSTOMER), getMyOrders);
router.get('/:id', authenticate, getOrderById);

export default router;
