import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { createReport } from '../controllers/report.controller.js';

const router = Router();

// Only authenticated customers, artisans, or admins can submit reports
router.post('/', authenticate, createReport);

export default router;
