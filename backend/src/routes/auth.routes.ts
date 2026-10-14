import { Router } from 'express';
import {
  registerCustomer,
  registerArtisan,
  login,
  getMe,
} from '../controllers/auth.controller.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  registerCustomerSchema,
  registerArtisanSchema,
  loginSchema,
} from '../schemas/auth.schemas.js';

const router = Router();

router.post('/register/customer', validateRequest(registerCustomerSchema), registerCustomer);
router.post('/register/artisan', validateRequest(registerArtisanSchema), registerArtisan);
router.post('/login', validateRequest(loginSchema), login);
router.get('/me', authenticate, getMe);

export default router;
