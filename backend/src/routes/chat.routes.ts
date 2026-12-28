import { Router } from 'express';
import { chatSahayak } from '../controllers/chat.controller.js';
import { aiRateLimiter } from '../middleware/rate-limit.middleware.js';

const router = Router();

router.post('/', aiRateLimiter, chatSahayak);
router.post('/chat', aiRateLimiter, chatSahayak);

export default router;
