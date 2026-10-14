import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { createOrderSchema, verifyRazorpayPaymentSchema } from '../schemas/order.schemas.js';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  verifyRazorpayPayment,
} from '../controllers/order.controller.js';

const router = Router();

router.post('/', authenticate, validateRequest(createOrderSchema), createOrder);
router.post(
  '/verify-razorpay',
  authenticate,
  validateRequest(verifyRazorpayPaymentSchema),
  verifyRazorpayPayment
);
router.get('/', authenticate, getMyOrders);
router.get('/:id', authenticate, getOrderById);

export default router;
