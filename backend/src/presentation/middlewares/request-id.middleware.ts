import { randomUUID } from 'node:crypto';
import { RequestHandler } from 'express';

export const requestIdMiddleware: RequestHandler = (_req, res, next) => {
  res.setHeader('X-Request-Id', randomUUID());
  next();
};
