import { Router } from 'express';
import { createPackage, updatePackage } from '../controllers/package.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createPackageSchema, packageParamsSchema, updatePackageSchema } from '../validations/package.validation';

export const packageRouter = Router();

packageRouter.post('/', authMiddleware, validate({ body: createPackageSchema }), createPackage);
packageRouter.patch(
  '/:id',
  authMiddleware,
  validate({ params: packageParamsSchema, body: updatePackageSchema }),
  updatePackage
);
