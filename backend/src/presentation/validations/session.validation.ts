import { z } from 'zod';

export const startSessionSchema = z.object({
  purchaseId: z.string().uuid()
});

export const endSessionSchema = z
  .object({
    sessionId: z.string().uuid().optional()
  })
  .default({});
