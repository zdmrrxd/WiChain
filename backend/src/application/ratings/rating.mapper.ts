import { RatingEntity } from '../../domain/entities';
import { RatingDto } from './rating.dto';

export const toRatingDto = (rating: RatingEntity): RatingDto => ({
  id: rating.id,
  userId: rating.userId,
  score: rating.score,
  comment: rating.comment,
  createdAt: rating.createdAt.toISOString()
});
