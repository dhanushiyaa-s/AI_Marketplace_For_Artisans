import { Router } from 'express';
import { getArtisanProfile, updateArtisanProfile } from '../controllers/artisan.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { updateArtisanProfileSchema } from '../schemas/auth.schemas.js';
import { Role } from '@prisma/client';

const router = Router();

router.get('/profile', authenticate, requireRole(Role.ARTISAN), getArtisanProfile);
router.put(
  '/profile',
  authenticate,
  requireRole(Role.ARTISAN),
  validateRequest(updateArtisanProfileSchema),
  updateArtisanProfile
);

export default router;
