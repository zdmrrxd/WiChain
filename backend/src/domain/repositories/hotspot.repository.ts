import { HotspotEntity } from '../entities';
import { HotspotSortOption, HotspotStatus } from '../enums';

export type HotspotOwnerSummary = {
  id: string;
  name: string;
};

export type HotspotRatingSummary = {
  rating: number;
  reviewCount: number;
};

export type HotspotWithSummary = HotspotEntity & HotspotRatingSummary;

export type HotspotWithOwner = HotspotWithSummary & {
  owner: HotspotOwnerSummary;
};

export type CreateHotspotInput = {
  ownerId: string;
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

export type UpdateHotspotInput = Partial<
  Pick<
    HotspotEntity,
    | 'title'
    | 'description'
    | 'city'
    | 'address'
    | 'latitude'
    | 'longitude'
    | 'pricePerHour'
    | 'downloadSpeed'
    | 'uploadSpeed'
    | 'status'
    | 'isOnline'
  >
>;

export type HotspotListQuery = {
  page: number;
  limit: number;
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

export type PaginatedHotspots = {
  items: HotspotWithSummary[];
  totalItems: number;
};

export interface HotspotRepository {
  list(query: HotspotListQuery): Promise<PaginatedHotspots>;
  findById(id: string): Promise<HotspotWithOwner | null>;
  create(input: CreateHotspotInput): Promise<HotspotEntity>;
  update(id: string, input: UpdateHotspotInput): Promise<HotspotEntity>;
  archive(id: string, archivedAt: Date): Promise<HotspotEntity>;
}
