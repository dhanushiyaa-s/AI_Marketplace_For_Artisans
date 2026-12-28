import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { addToCartSchema, updateCartItemSchema } from '../schemas/cart.schemas.js';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
} from '../controllers/cart.controller.js';

const router = Router();

// Cart is strictly restricted to CUSTOMER role
router.use(authenticate);
router.use(requireRole(Role.CUSTOMER));

router.get('/', getCart);
router.post('/items', validateRequest(addToCartSchema), addToCart);
router.patch('/items/:itemId', validateRequest(updateCartItemSchema), updateCartItem);
router.delete('/items/:itemId', removeCartItem);

export default router;
