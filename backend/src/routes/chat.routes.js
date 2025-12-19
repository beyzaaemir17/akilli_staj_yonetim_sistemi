import express from 'express';
import * as chatController from '../controllers/chat.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Tüm chat route'ları authentication gerektirir
router.use(authenticate);

// POST /api/chat - Mesaj gönder
router.post('/', chatController.sendMessage);

export default router;

