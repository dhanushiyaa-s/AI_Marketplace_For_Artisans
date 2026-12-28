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
  getAdminExceptions,
  getModerationLogs,
  moderateProductAction,
  moderateArtisanAction,
  resolveReportAction,
  listSettings,
  updateSetting,
  getAdminAiUsage,
} from '../controllers/admin.controller.js';

const router = Router();

// Enforce authentication & ADMIN role across all admin routes
router.use(authenticate);
router.use(requireRole(Role.ADMIN));

// Platform Overview Metrics
router.get('/stats', getAdminStats);

// Exception & Triage Queue (Requires Attention)
router.get('/exceptions', getAdminExceptions);
router.get('/moderation-logs', getModerationLogs);

// Moderation Actions
router.post('/products/:id/moderate', moderateProductAction);
router.post('/artisans/:id/moderate', moderateArtisanAction);
router.post('/reports/:id/resolve', resolveReportAction);

// Legacy/Direct Tables
router.get('/artisans', getAdminArtisans);
router.patch('/artisans/:id/verify', verifyArtisan);

router.get('/products', getAdminProducts);
router.patch('/products/:id/status', updateProductStatus);

router.get('/reviews', getAdminReviews);
router.patch('/reviews/:id/approve', moderateReview);


// Dynamic System Settings
router.get('/settings', listSettings);
router.put('/settings/:key', updateSetting);
router.get('/ai-usage', getAdminAiUsage);

export default router;

