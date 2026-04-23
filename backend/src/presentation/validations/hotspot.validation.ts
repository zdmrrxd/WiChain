import { z } from 'zod';
import { HotspotSortOption, HotspotStatus } from '../../domain/enums';

const uuidSchema = z.string().uuid();

export const hotspotParamsSchema = z.object({
  id: uuidSchema
});

export const listHotspotsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().trim().min(1).optional(),
  city: z.string().trim().min(1).optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  radiusKm: z.coerce.number().positive().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minSpeed: z.coerce.number().min(1).optional(),
  status: z.nativeEnum(HotspotStatus).optional(),
  sort: z.nativeEnum(HotspotSortOption).optional()
});

export const createHotspotSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(1000),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(250),
  latitude: z.number(),
  longitude: z.number(),
  downloadSpeed: z.number().min(1),
  uploadSpeed: z.number().min(1),
  pricePerHour: z.number().min(0),
  status: z.enum([HotspotStatus.DRAFT, HotspotStatus.ACTIVE]).optional()
});

export const updateHotspotSchema = z
  .object({
    title: z.string().trim().min(3).max(120).optional(),
    description: z.string().trim().min(10).max(1000).optional(),
    city: z.string().trim().min(2).max(80).optional(),
    address: z.string().trim().min(5).max(250).optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    downloadSpeed: z.number().min(1).optional(),
    uploadSpeed: z.number().min(1).optional(),
    pricePerHour: z.number().min(0).optional(),
    status: z.nativeEnum(HotspotStatus).optional(),
    isOnline: z.boolean().optional()
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required'
  });
