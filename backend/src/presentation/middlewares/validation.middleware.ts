import { RequestHandler } from 'express';
import { ZodTypeAny, z } from 'zod';

type ValidationSchemas = {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
};

export const validate =
  (schemas: ValidationSchemas): RequestHandler =>
  (req, _res, next) => {
    if (schemas.body) {
      req.body = schemas.body.parse(req.body);
    }

    if (schemas.query) {
      req.query = schemas.query.parse(req.query) as z.infer<ZodTypeAny>;
    }

    if (schemas.params) {
      req.params = schemas.params.parse(req.params);
    }

    next();
  };
