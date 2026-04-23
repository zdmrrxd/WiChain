import { Prisma, Rating as PrismaRating } from '@prisma/client';
import { RatingEntity } from '../../domain/entities';
import {
  CreateRatingInput,
  RatingListQuery,
  RatingRepository
} from '../../domain/repositories/rating.repository';
import { AppError } from '../../shared/errors';
import { prisma } from '../database/prisma';
import { isUniqueConstraintError } from './prisma-user.repository';

export class PrismaRatingRepository implements RatingRepository {
  async create(input: CreateRatingInput): Promise<RatingEntity> {
    try {
      const rating = await prisma.rating.create({
        data: {
          userId: input.userId,
          hotspotId: input.hotspotId,
          purchaseId: input.purchaseId,
          score: input.score,
          comment: input.comment
        }
      });

      return this.toEntity(rating);
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new AppError('Purchase has already been rated', 'RATING_ALREADY_EXISTS', 409);
      }

      throw error;
    }
  }

  async findByUserAndPurchase(userId: string, purchaseId: string): Promise<RatingEntity | null> {
    const rating = await prisma.rating.findUnique({
      where: {
        userId_purchaseId: {
          userId,
          purchaseId
        }
      }
    });

    return rating ? this.toEntity(rating) : null;
  }

  async listByHotspot(query: RatingListQuery) {
    const where: Prisma.RatingWhereInput = {
      hotspotId: query.hotspotId
    };
    const skip = (query.page - 1) * query.limit;
    const [items, totalItems] = await prisma.$transaction([
      prisma.rating.findMany({
        where,
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: query.limit
      }),
      prisma.rating.count({ where })
    ]);

    return {
      items: items.map((rating) => this.toEntity(rating)),
      totalItems
    };
  }

  private toEntity(rating: PrismaRating): RatingEntity {
    return {
      id: rating.id,
      userId: rating.userId,
      hotspotId: rating.hotspotId,
      purchaseId: rating.purchaseId,
      score: rating.score,
      comment: rating.comment,
      createdAt: rating.createdAt
    };
  }
}
