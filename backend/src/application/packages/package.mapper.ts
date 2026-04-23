import { PackageEntity } from '../../domain/entities';
import { PackageDto } from './package.dto';

export const toPackageDto = (pkg: PackageEntity): PackageDto => ({
  id: pkg.id,
  hotspotId: pkg.hotspotId,
  name: pkg.name,
  durationMinutes: pkg.durationMinutes,
  priceUsd: pkg.priceUsd,
  priceNativeToken: pkg.priceNativeToken,
  maxDevices: pkg.maxDevices,
  isActive: pkg.isActive
});
