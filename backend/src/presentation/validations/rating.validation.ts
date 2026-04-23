import { z } from 'zod';

export const createRatingSchema = z.object({
  hotspotId: z.string().uuid(),
  purchaseId: z.string().uuid(),
  score: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional()
});

export const listRatingsQuerySchema = z.object({
  hotspotId: z.string().uuid(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
});
