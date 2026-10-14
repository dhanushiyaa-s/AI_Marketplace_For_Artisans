import { Router } from 'express';
import { chatSahayak } from '../controllers/chat.controller.js';
const router = Router();
router.post('/chat', chatSahayak);
export default router;
