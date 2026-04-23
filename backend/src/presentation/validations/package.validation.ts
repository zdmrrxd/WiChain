import { z } from 'zod';

export const packageParamsSchema = z.object({
  id: z.string().uuid()
});

export const hotspotPackagesParamsSchema = z.object({
  id: z.string().uuid()
});

export const createPackageSchema = z.object({
  hotspotId: z.string().uuid(),
  name: z.string().trim().min(2).max(60),
  durationMinutes: z.number().int().min(5),
  priceUsd: z.string().trim().min(1).optional(),
  priceNativeToken: z.string().trim().min(1),
  maxDevices: z.number().int().min(1).max(10)
});

export const updatePackageSchema = z
  .object({
    name: z.string().trim().min(2).max(60).optional(),
    durationMinutes: z.number().int().min(5).optional(),
    priceUsd: z.string().trim().min(1).nullable().optional(),
    priceNativeToken: z.string().trim().min(1).optional(),
    maxDevices: z.number().int().min(1).max(10).optional(),
    isActive: z.boolean().optional()
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required'
  });
