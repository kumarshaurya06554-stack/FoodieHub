import { Router } from 'express';
import { getUserFavorites } from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/favorites', authenticate, getUserFavorites);

export default router;

