import { Router } from 'express';
import { postChat } from '../controllers/geminiController.js';

const router = Router();

// POST /chat — envia mensagem e recebe resposta em streaming
router.post('/', postChat);

export default router;
