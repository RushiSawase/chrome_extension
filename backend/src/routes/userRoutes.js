import { Router } from 'express';
import { profile } from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';

export const userRoutes = Router();

userRoutes.get('/profile', requireAuth, profile);
