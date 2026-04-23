import { RequestHandler } from 'express';
import { fail } from '../../shared/http';

export const notFoundMiddleware: RequestHandler = (req, res) => {
  return fail(res, `Route ${req.method} ${req.originalUrl} not found`, 'NOT_FOUND', 404);
};
