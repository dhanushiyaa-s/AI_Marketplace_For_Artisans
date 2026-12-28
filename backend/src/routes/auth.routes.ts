import { Router } from 'express';
import {
  registerCustomer,
  registerArtisan,
  login,
  getMe,
  googleLogin,
} from '../controllers/auth.controller.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { loginRateLimiter } from '../middleware/rate-limit.middleware.js';
import {
  registerCustomerSchema,
  registerArtisanSchema,
  loginSchema,
} from '../schemas/auth.schemas.js';

const router = Router();

router.post('/register/customer', validateRequest(registerCustomerSchema), registerCustomer);
router.post('/register/artisan', validateRequest(registerArtisanSchema), registerArtisan);
router.post('/login', loginRateLimiter, validateRequest(loginSchema), login);
router.post('/google', googleLogin);
router.get('/me', authenticate, getMe);

export default router;
