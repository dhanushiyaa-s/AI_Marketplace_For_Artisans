import { Router } from 'express';
import {
  getArtisanProfile,
  updateArtisanProfile,
  getArtisanOrders,
  updateArtisanOrderStatus,
  updateArtisanOrderItemStatus,
  getArtisanDashboardStats,
  getArtisanProducts,
} from '../controllers/artisan.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { updateArtisanProfileSchema } from '../schemas/auth.schemas.js';
import { Role } from '@prisma/client';

const router = Router();

// All artisan routes require authentication and ARTISAN role
router.use(authenticate);
router.use(requireRole(Role.ARTISAN));

// Profile & product management
router.get('/profile', getArtisanProfile);
router.put('/profile', validateRequest(updateArtisanProfileSchema), updateArtisanProfile);
router.get('/dashboard-stats', getArtisanDashboardStats);
router.get('/products', getArtisanProducts);

// Incoming order fulfilment (read + update shipping status only for own products)
router.get('/orders', getArtisanOrders);
router.patch('/orders/:orderId/status', updateArtisanOrderStatus);
router.patch('/orders/:orderId/items/:itemId/status', updateArtisanOrderItemStatus);

export default router;
