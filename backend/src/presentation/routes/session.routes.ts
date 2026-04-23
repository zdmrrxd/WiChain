import { Router } from 'express';
import { endSession, getActiveSession, startSession } from '../controllers/session.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import { endSessionSchema, startSessionSchema } from '../validations/session.validation';

export const sessionRouter = Router();

sessionRouter.post('/start', authMiddleware, validate({ body: startSessionSchema }), startSession);
sessionRouter.post('/end', authMiddleware, validate({ body: endSessionSchema }), endSession);
sessionRouter.get('/active', authMiddleware, getActiveSession);
