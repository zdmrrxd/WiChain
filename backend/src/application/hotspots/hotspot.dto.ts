import { HotspotSortOption, HotspotStatus, UserRole } from '../../domain/enums';

export type Actor = {
  id: string;
  role: UserRole;
};

export type CreateHotspotDto = {
  title: string;
  description: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  pricePerHour: number;
  downloadSpeed: number;
  uploadSpeed: number;
  status?: HotspotStatus.DRAFT | HotspotStatus.ACTIVE;
};

export type UpdateHotspotDto = Partial<
  CreateHotspotDto & {
    status: HotspotStatus;
    isOnline: boolean;
  }
>;

export type ListHotspotsDto = {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  minPrice?: number;
  maxPrice?: number;
  minSpeed?: number;
  status?: HotspotStatus;
  sort?: HotspotSortOption;
};

export type HotspotListItemDto = {
  id: string;
  title: string;
  description: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  downloadSpeed: number;
  uploadSpeed: number;
  pricePerHour: number;
  rating: number;
  reviewCount: number;
  distanceKm?: number;
  status: HotspotStatus;
  isOnline: boolean;
  ownerId: string;
  createdAt: string;
};

export type HotspotDetailDto = Omit<HotspotListItemDto, 'ownerId' | 'createdAt' | 'distanceKm'> & {
  owner: {
    id: string;
    name: string;
  };
};
