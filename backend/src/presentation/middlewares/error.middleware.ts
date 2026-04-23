import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../shared/errors';
import { fail } from '../../shared/http';
import { logger } from '../../infrastructure/logging/logger';

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return fail(
      res,
      'Please check form fields',
      'VALIDATION_ERROR',
      422,
      error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }))
    );
  }

  if (error instanceof AppError) {
    return fail(res, error.message, error.code, error.statusCode, error.errors);
  }

  logger.error('Unhandled application error', {
    message: error instanceof Error ? error.message : String(error)
  });

  return fail(res, 'Something went wrong', 'INTERNAL_SERVER_ERROR', 500);
};
