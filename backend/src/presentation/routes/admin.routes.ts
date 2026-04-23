import { Router } from 'express';
import { listAdminHotspots, listAdminUsers } from '../controllers/admin.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import { adminListQuerySchema } from '../validations/admin.validation';

export const adminRouter = Router();

adminRouter.get('/users', authMiddleware, validate({ query: adminListQuerySchema }), listAdminUsers);
adminRouter.get('/hotspots', authMiddleware, validate({ query: adminListQuerySchema }), listAdminHotspots);
