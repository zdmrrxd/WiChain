import { RatingEntity } from '../entities';

export type CreateRatingInput = {
  userId: string;
  hotspotId: string;
  purchaseId: string;
  score: number;
  comment?: string | null;
};

export type RatingListQuery = {
  hotspotId: string;
  page: number;
  limit: number;
};

export type PaginatedRatings = {
  items: RatingEntity[];
  totalItems: number;
};

export interface RatingRepository {
  create(input: CreateRatingInput): Promise<RatingEntity>;
  findByUserAndPurchase(userId: string, purchaseId: string): Promise<RatingEntity | null>;
  listByHotspot(query: RatingListQuery): Promise<PaginatedRatings>;
}
