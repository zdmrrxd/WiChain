import { Router } from 'express';
import { adminRouter } from './admin.routes';
import { analyticsRouter } from './analytics.routes';
import { authRouter } from './auth.routes';
import { healthRouter } from './health.routes';
import { hotspotRouter } from './hotspot.routes';
import { packageRouter } from './package.routes';
import { paymentRouter } from './payment.routes';
import { ratingRouter } from './rating.routes';
import { sessionRouter } from './session.routes';
import { walletRouter } from './wallet.routes';

export const apiRouter = Router();

apiRouter.use('/admin', adminRouter);
apiRouter.use('/analytics', analyticsRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/health', healthRouter);
apiRouter.use('/hotspots', hotspotRouter);
apiRouter.use('/packages', packageRouter);
apiRouter.use('/payments', paymentRouter);
apiRouter.use('/ratings', ratingRouter);
apiRouter.use('/sessions', sessionRouter);
apiRouter.use('/wallet', walletRouter);
