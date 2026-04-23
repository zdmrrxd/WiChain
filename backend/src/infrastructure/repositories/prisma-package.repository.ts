import { Package as PrismaPackage } from '@prisma/client';
import { PackageEntity } from '../../domain/entities';
import { HotspotStatus } from '../../domain/enums';
import {
  CreatePackageInput,
  PackageRepository,
  PackageWithHotspotOwner,
  UpdatePackageInput
} from '../../domain/repositories/package.repository';
import { prisma } from '../database/prisma';

type PrismaPackageWithHotspot = PrismaPackage & {
  hotspot: {
    id: string;
    ownerId: string;
    status: string;
  };
};

export class PrismaPackageRepository implements PackageRepository {
  async listActiveByHotspotId(hotspotId: string): Promise<PackageEntity[]> {
    const packages = await prisma.package.findMany({
      where: {
        hotspotId,
        isActive: true
      },
      orderBy: {
        durationMinutes: 'asc'
      }
    });

    return packages.map((pkg) => this.toEntity(pkg));
  }

  async findById(id: string): Promise<PackageWithHotspotOwner | null> {
    const pkg = await prisma.package.findUnique({
      where: { id },
      include: {
        hotspot: {
          select: {
            id: true,
            ownerId: true,
            status: true
          }
        }
      }
    });

    return pkg ? this.toEntityWithHotspot(pkg) : null;
  }

  async create(input: CreatePackageInput): Promise<PackageEntity> {
    const pkg = await prisma.package.create({
      data: {
        hotspotId: input.hotspotId,
        name: input.name,
        durationMinutes: input.durationMinutes,
        priceUsd: input.priceUsd,
        priceNativeToken: input.priceNativeToken,
        maxDevices: input.maxDevices
      }
    });

    return this.toEntity(pkg);
  }

  async update(id: string, input: UpdatePackageInput): Promise<PackageEntity> {
    const pkg = await prisma.package.update({
      where: { id },
      data: input
    });

    return this.toEntity(pkg);
  }

  private toEntity(pkg: PrismaPackage): PackageEntity {
    return {
      id: pkg.id,
      hotspotId: pkg.hotspotId,
      name: pkg.name,
      durationMinutes: pkg.durationMinutes,
      priceUsd: pkg.priceUsd?.toFixed(2) ?? null,
      priceNativeToken: pkg.priceNativeToken.toString(),
      maxDevices: pkg.maxDevices,
      isActive: pkg.isActive,
      createdAt: pkg.createdAt,
      updatedAt: pkg.updatedAt
    };
  }

  private toEntityWithHotspot(pkg: PrismaPackageWithHotspot): PackageWithHotspotOwner {
    return {
      ...this.toEntity(pkg),
      hotspot: {
        ...pkg.hotspot,
        status: pkg.hotspot.status as HotspotStatus
      }
    };
  }
}
