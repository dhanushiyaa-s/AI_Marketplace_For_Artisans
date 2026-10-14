import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { addToCartSchema, updateCartItemSchema } from '../schemas/cart.schemas.js';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
} from '../controllers/cart.controller.js';

const router = Router();

router.get('/', authenticate, getCart);
router.post('/items', authenticate, validateRequest(addToCartSchema), addToCart);
router.patch('/items/:itemId', authenticate, validateRequest(updateCartItemSchema), updateCartItem);
router.delete('/items/:itemId', authenticate, removeCartItem);

export default router;
