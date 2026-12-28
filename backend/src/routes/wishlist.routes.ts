import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateParams } from '../middleware/validate.middleware.js';
import { wishlistParamsSchema } from '../schemas/wishlist.schemas.js';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from '../controllers/wishlist.controller.js';

const router = Router();

// Wishlist is strictly restricted to CUSTOMER role
router.use(authenticate);
router.use(requireRole(Role.CUSTOMER));

router.get('/', getWishlist);
router.post('/:productId', validateParams(wishlistParamsSchema), addToWishlist);
router.delete('/:productId', validateParams(wishlistParamsSchema), removeFromWishlist);

export default router;
