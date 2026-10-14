import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import {
  getAdminStats,
  getAdminArtisans,
  verifyArtisan,
  getAdminProducts,
  updateProductStatus,
  getAdminReviews,
  moderateReview,
} from '../controllers/admin.controller.js';

const router = Router();

// Enforce authentication & ADMIN role across all admin routes
router.use(authenticate);
router.use(requireRole(Role.ADMIN));

router.get('/stats', getAdminStats);
router.get('/artisans', getAdminArtisans);
router.patch('/artisans/:id/verify', verifyArtisan);

router.get('/products', getAdminProducts);
router.patch('/products/:id/status', updateProductStatus);

router.get('/reviews', getAdminReviews);
router.patch('/reviews/:id/approve', moderateReview);

export default router;
