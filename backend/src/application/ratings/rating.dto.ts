export type RatingActor = {
  id: string;
};

export type CreateRatingDto = {
  hotspotId: string;
  purchaseId: string;
  score: number;
  comment?: string | null;
};

export type ListRatingsDto = {
  hotspotId: string;
  page?: number;
  limit?: number;
};

export type RatingDto = {
  id: string;
  userId: string;
  score: number;
  comment: string | null;
  createdAt: string;
};
