import { PaymentStatus } from '../../domain/enums';
import { PurchaseRepository } from '../../domain/repositories/purchase.repository';
import { RatingRepository } from '../../domain/repositories/rating.repository';
import { SessionRepository } from '../../domain/repositories/session.repository';
import { AppError } from '../../shared/errors';
import { CreateRatingDto, ListRatingsDto, RatingActor } from './rating.dto';
import { toRatingDto } from './rating.mapper';

export class RatingService {
  constructor(
    private readonly ratingRepository: RatingRepository,
    private readonly purchaseRepository: PurchaseRepository,
    private readonly sessionRepository: SessionRepository
  ) {}

  async create(actor: RatingActor, input: CreateRatingDto) {
    const purchase = await this.purchaseRepository.findByIdWithAccessDetails(input.purchaseId);

    if (!purchase || purchase.userId !== actor.id) {
      throw new AppError('Resource not found', 'PURCHASE_NOT_FOUND', 404);
    }

    if (purchase.paymentStatus !== PaymentStatus.CONFIRMED) {
      throw new AppError('Payment must be confirmed before rating', 'PAYMENT_NOT_CONFIRMED', 409);
    }

    if (purchase.package.hotspotId !== input.hotspotId) {
      throw new AppError('Purchase does not belong to hotspot', 'PURCHASE_HOTSPOT_MISMATCH', 400);
    }

    if (purchase.package.hotspot.ownerId === actor.id) {
      throw new AppError('Node owners cannot rate their own hotspots', 'SELF_RATING_NOT_ALLOWED', 403);
    }

    const completedSession = await this.sessionRepository.findCompletedByUserAndPurchase(actor.id, input.purchaseId);

    if (!completedSession) {
      throw new AppError('Only completed sessions can be rated', 'SESSION_NOT_COMPLETED', 409);
    }

    const existingRating = await this.ratingRepository.findByUserAndPurchase(actor.id, input.purchaseId);

    if (existingRating) {
      throw new AppError('Purchase has already been rated', 'RATING_ALREADY_EXISTS', 409);
    }

    const rating = await this.ratingRepository.create({
      userId: actor.id,
      hotspotId: input.hotspotId,
      purchaseId: input.purchaseId,
      score: input.score,
      comment: input.comment ?? null
    });

    return {
      id: rating.id,
      hotspotId: rating.hotspotId,
      purchaseId: rating.purchaseId,
      score: rating.score,
      comment: rating.comment,
      createdAt: rating.createdAt.toISOString()
    };
  }

  async list(query: ListRatingsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const result = await this.ratingRepository.listByHotspot({
      hotspotId: query.hotspotId,
      page,
      limit
    });

    return {
      items: result.items.map(toRatingDto),
      pagination: {
        page,
        limit,
        totalItems: result.totalItems,
        totalPages: Math.ceil(result.totalItems / limit)
      }
    };
  }
}
