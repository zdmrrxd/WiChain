import { Router } from 'express';
import { getOwnerAnalytics } from '../controllers/analytics.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

export const analyticsRouter = Router();

analyticsRouter.get('/owner', authMiddleware, getOwnerAnalytics);
