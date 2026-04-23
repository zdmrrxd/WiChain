import { HotspotStatus, UserRole } from '../enums';

export type AdminListQuery = {
  page: number;
  limit: number;
};

export type AdminUserListItem = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
};

export type AdminHotspotListItem = {
  id: string;
  title: string;
  status: HotspotStatus;
  ownerId: string;
};

export type PaginatedAdminUsers = {
  items: AdminUserListItem[];
  totalItems: number;
};

export type PaginatedAdminHotspots = {
  items: AdminHotspotListItem[];
  totalItems: number;
};

export interface AdminRepository {
  listUsers(query: AdminListQuery): Promise<PaginatedAdminUsers>;
  listHotspots(query: AdminListQuery): Promise<PaginatedAdminHotspots>;
}
