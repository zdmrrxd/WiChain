import { HotspotStatus, UserRole } from '../../domain/enums';
import { HotspotRepository } from '../../domain/repositories/hotspot.repository';
import { PackageRepository } from '../../domain/repositories/package.repository';
import { AppError } from '../../shared/errors';
import { toPackageDto } from './package.mapper';
import { Actor, CreatePackageDto, UpdatePackageDto } from './package.dto';

export class PackageService {
  constructor(
    private readonly packageRepository: PackageRepository,
    private readonly hotspotRepository: HotspotRepository
  ) {}

  async listByHotspot(hotspotId: string) {
    const hotspot = await this.hotspotRepository.findById(hotspotId);

    if (!hotspot || hotspot.status === HotspotStatus.ARCHIVED) {
      throw new AppError('Resource not found', 'HOTSPOT_NOT_FOUND', 404);
    }

    const packages = await this.packageRepository.listActiveByHotspotId(hotspotId);
    return packages.map(toPackageDto);
  }

  async create(actor: Actor, input: CreatePackageDto) {
    const hotspot = await this.hotspotRepository.findById(input.hotspotId);

    if (!hotspot || hotspot.status === HotspotStatus.ARCHIVED) {
      throw new AppError('Resource not found', 'HOTSPOT_NOT_FOUND', 404);
    }

    this.assertCanManage(actor, hotspot.ownerId);

    const pkg = await this.packageRepository.create(input);

    return {
      id: pkg.id,
      hotspotId: pkg.hotspotId,
      name: pkg.name
    };
  }

  async update(actor: Actor, id: string, input: UpdatePackageDto) {
    const existingPackage = await this.packageRepository.findById(id);

    if (!existingPackage || existingPackage.hotspot.status === HotspotStatus.ARCHIVED) {
      throw new AppError('Resource not found', 'PACKAGE_NOT_FOUND', 404);
    }

    this.assertCanManage(actor, existingPackage.hotspot.ownerId);

    const updated = await this.packageRepository.update(id, input);

    return {
      id: updated.id,
      isActive: updated.isActive,
      updatedAt: updated.updatedAt.toISOString()
    };
  }

  private assertCanManage(actor: Actor, ownerId: string) {
    if (actor.role === UserRole.ADMIN) {
      return;
    }

    if (actor.role === UserRole.NODE_OWNER && actor.id === ownerId) {
      return;
    }

    throw new AppError('You do not have access', 'FORBIDDEN', 403);
  }
}
