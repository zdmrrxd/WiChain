import { HotspotStatus, UserRole } from '../../domain/enums';

export type AdminActor = {
  id: string;
  role: UserRole;
};

export type AdminListDto = {
  page?: number;
  limit?: number;
};

export type AdminUserDto = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
};

export type AdminHotspotDto = {
  id: string;
  title: string;
  status: HotspotStatus;
  ownerId: string;
};
