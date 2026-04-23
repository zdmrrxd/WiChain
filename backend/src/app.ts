import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './infrastructure/config/env';
import { errorMiddleware } from './presentation/middlewares/error.middleware';
import { notFoundMiddleware } from './presentation/middlewares/not-found.middleware';
import { requestIdMiddleware } from './presentation/middlewares/request-id.middleware';
import { apiRouter } from './presentation/routes';
import { docsRouter } from './presentation/routes/docs.routes';

export const createApp = () => {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestIdMiddleware);
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  app.use(
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      max: env.RATE_LIMIT_MAX,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  app.use(env.API_BASE_PATH, apiRouter);
  app.use('/docs', docsRouter);
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
};
