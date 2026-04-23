import { Router } from 'express';
import { createRating, listRatings } from '../controllers/rating.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createRatingSchema, listRatingsQuerySchema } from '../validations/rating.validation';

export const ratingRouter = Router();

ratingRouter.post('/', authMiddleware, validate({ body: createRatingSchema }), createRating);
ratingRouter.get('/', validate({ query: listRatingsQuerySchema }), listRatings);
