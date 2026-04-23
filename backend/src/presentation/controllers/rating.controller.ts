import { RatingService } from '../../application/ratings/rating.service';
import { ListRatingsDto } from '../../application/ratings/rating.dto';
import { PrismaPurchaseRepository } from '../../infrastructure/repositories/prisma-purchase.repository';
import { PrismaRatingRepository } from '../../infrastructure/repositories/prisma-rating.repository';
import { PrismaSessionRepository } from '../../infrastructure/repositories/prisma-session.repository';
import { asyncHandler } from '../../shared/async-handler';
import { created, ok } from '../../shared/http';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const ratingService = new RatingService(
  new PrismaRatingRepository(),
  new PrismaPurchaseRepository(),
  new PrismaSessionRepository()
);

export const createRating = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await ratingService.create({ id: authReq.user.sub }, req.body);
  return created(res, result);
});

export const listRatings = asyncHandler(async (req, res) => {
  const result = await ratingService.list(req.query as unknown as ListRatingsDto);
  return ok(res, result);
});
