import { UserRole } from '../../domain/enums';

export type Actor = {
  id: string;
  role: UserRole;
};

export type CreatePackageDto = {
  hotspotId: string;
  name: string;
  durationMinutes: number;
  priceUsd?: string | null;
  priceNativeToken: string;
  maxDevices: number;
};

export type UpdatePackageDto = Partial<
  Pick<CreatePackageDto, 'name' | 'durationMinutes' | 'priceUsd' | 'priceNativeToken' | 'maxDevices'> & {
    isActive: boolean;
  }
>;

export type PackageDto = {
  id: string;
  hotspotId: string;
  name: string;
  durationMinutes: number;
  priceUsd: string | null;
  priceNativeToken: string;
  maxDevices: number;
  isActive: boolean;
};
