import { Router } from 'express';
import { getCategories, createCategory } from '../controllers/category.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', getCategories);
router.post('/', authenticate, requireRole(Role.ADMIN), createCategory);

export default router;
