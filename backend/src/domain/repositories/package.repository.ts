import { PackageEntity } from '../entities';
import { HotspotStatus } from '../enums';

export type PackageWithHotspotOwner = PackageEntity & {
  hotspot: {
    id: string;
    ownerId: string;
    status: HotspotStatus;
  };
};

export type CreatePackageInput = {
  hotspotId: string;
  name: string;
  durationMinutes: number;
  priceUsd?: string | null;
  priceNativeToken: string;
  maxDevices: number;
};

export type UpdatePackageInput = Partial<
  Pick<PackageEntity, 'name' | 'durationMinutes' | 'priceUsd' | 'priceNativeToken' | 'maxDevices' | 'isActive'>
>;

export interface PackageRepository {
  listActiveByHotspotId(hotspotId: string): Promise<PackageEntity[]>;
  findById(id: string): Promise<PackageWithHotspotOwner | null>;
  create(input: CreatePackageInput): Promise<PackageEntity>;
  update(id: string, input: UpdatePackageInput): Promise<PackageEntity>;
}
