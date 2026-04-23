import { beforeEach, describe, expect, it } from 'vitest';
import { PackageService } from '../src/application/packages/package.service';
import { HotspotEntity, PackageEntity } from '../src/domain/entities';
import { HotspotSortOption, HotspotStatus, UserRole } from '../src/domain/enums';
import {
  CreateHotspotInput,
  HotspotListQuery,
  HotspotRepository,
  HotspotWithOwner,
  UpdateHotspotInput
} from '../src/domain/repositories/hotspot.repository';
import {
  CreatePackageInput,
  PackageRepository,
  PackageWithHotspotOwner,
  UpdatePackageInput
} from '../src/domain/repositories/package.repository';
import { AppError } from '../src/shared/errors';

class InMemoryHotspotRepository implements HotspotRepository {
  private hotspots = new Map<string, HotspotWithOwner>();

  constructor(seed: HotspotWithOwner[]) {
    seed.forEach((hotspot) => this.hotspots.set(hotspot.id, hotspot));
  }

  async list(_query: HotspotListQuery) {
    return {
      items: Array.from(this.hotspots.values()),
      totalItems: this.hotspots.size
    };
  }

  async findById(id: string): Promise<HotspotWithOwner | null> {
    return this.hotspots.get(id) ?? null;
  }

  async create(input: CreateHotspotInput): Promise<HotspotEntity> {
    const hotspot = makeHotspot({
      id: `hotspot-${this.hotspots.size + 1}`,
      ownerId: input.ownerId,
      title: input.title,
      description: input.description,
      city: input.city,
      address: input.address,
      latitude: input.latitude,
      longitude: input.longitude,
      pricePerHour: input.pricePerHour,
      downloadSpeed: input.downloadSpeed,
      uploadSpeed: input.uploadSpeed,
      status: input.status ?? HotspotStatus.DRAFT
    });

    this.hotspots.set(hotspot.id, hotspot);
    return hotspot;
  }

  async update(id: string, input: UpdateHotspotInput): Promise<HotspotEntity> {
    const hotspot = this.hotspots.get(id);

    if (!hotspot) {
      throw new Error('Hotspot not found');
    }

    const updated = { ...hotspot, ...input };
    this.hotspots.set(id, updated);
    return updated;
  }

  async archive(id: string, archivedAt: Date): Promise<HotspotEntity> {
    const hotspot = this.hotspots.get(id);

    if (!hotspot) {
      throw new Error('Hotspot not found');
    }

    const archived = { ...hotspot, status: HotspotStatus.ARCHIVED, archivedAt };
    this.hotspots.set(id, archived);
    return archived;
  }
}

class InMemoryPackageRepository implements PackageRepository {
  private packages = new Map<string, PackageWithHotspotOwner>();

  constructor(
    seed: PackageWithHotspotOwner[],
    private readonly hotspotRepository: HotspotRepository
  ) {
    seed.forEach((pkg) => this.packages.set(pkg.id, pkg));
  }

  async listActiveByHotspotId(hotspotId: string): Promise<PackageEntity[]> {
    return Array.from(this.packages.values()).filter((pkg) => pkg.hotspotId === hotspotId && pkg.isActive);
  }

  async findById(id: string): Promise<PackageWithHotspotOwner | null> {
    return this.packages.get(id) ?? null;
  }

  async create(input: CreatePackageInput): Promise<PackageEntity> {
    const hotspot = await this.hotspotRepository.findById(input.hotspotId);

    if (!hotspot) {
      throw new Error('Hotspot not found');
    }

    const now = new Date('2026-04-23T00:00:00.000Z');
    const pkg: PackageWithHotspotOwner = {
      id: `package-${this.packages.size + 1}`,
      hotspotId: input.hotspotId,
      name: input.name,
      durationMinutes: input.durationMinutes,
      priceUsd: input.priceUsd ?? null,
      priceNativeToken: input.priceNativeToken,
      maxDevices: input.maxDevices,
      isActive: true,
      createdAt: now,
      updatedAt: now,
      hotspot: {
        id: hotspot.id,
        ownerId: hotspot.ownerId,
        status: hotspot.status
      }
    };

    this.packages.set(pkg.id, pkg);
    return pkg;
  }

  async update(id: string, input: UpdatePackageInput): Promise<PackageEntity> {
    const pkg = this.packages.get(id);

    if (!pkg) {
      throw new Error('Package not found');
    }

    const updated: PackageWithHotspotOwner = {
      ...pkg,
      ...input,
      updatedAt: new Date('2026-04-23T01:00:00.000Z')
    };

    this.packages.set(id, updated);
    return updated;
  }
}

const makeHotspot = (overrides: Partial<HotspotWithOwner> = {}): HotspotWithOwner => {
  const now = new Date('2026-04-23T00:00:00.000Z');

  return {
    id: 'hotspot-1',
    ownerId: 'owner-1',
    title: 'Cafe WiFi',
    description: 'Fast neighborhood hotspot',
    city: 'Ankara',
    address: 'Main street 1',
    latitude: 39.92,
    longitude: 32.85,
    pricePerHour: 1.5,
    downloadSpeed: 100,
    uploadSpeed: 20,
    isOnline: true,
    status: HotspotStatus.ACTIVE,
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
    owner: {
      id: 'owner-1',
      name: 'Owner User'
    },
    ...overrides
  };
};

const makePackage = (overrides: Partial<PackageWithHotspotOwner> = {}): PackageWithHotspotOwner => {
  const now = new Date('2026-04-23T00:00:00.000Z');

  return {
    id: 'package-1',
    hotspotId: 'hotspot-1',
    name: '1 Hour',
    durationMinutes: 60,
    priceUsd: '1.50',
    priceNativeToken: '0.05',
    maxDevices: 1,
    isActive: true,
    createdAt: now,
    updatedAt: now,
    hotspot: {
      id: 'hotspot-1',
      ownerId: 'owner-1',
      status: HotspotStatus.ACTIVE
    },
    ...overrides
  };
};

describe('PackageService', () => {
  let hotspotRepository: InMemoryHotspotRepository;
  let packageRepository: InMemoryPackageRepository;
  let service: PackageService;

  beforeEach(() => {
    hotspotRepository = new InMemoryHotspotRepository([
      makeHotspot(),
      makeHotspot({
        id: 'hotspot-2',
        status: HotspotStatus.ARCHIVED,
        archivedAt: new Date('2026-04-23T00:00:00.000Z')
      })
    ]);
    packageRepository = new InMemoryPackageRepository(
      [
        makePackage(),
        makePackage({
          id: 'package-2',
          name: 'Inactive',
          isActive: false
        }),
        makePackage({
          id: 'package-3',
          hotspotId: 'hotspot-2',
          hotspot: {
            id: 'hotspot-2',
            ownerId: 'owner-1',
            status: HotspotStatus.ARCHIVED
          }
        })
      ],
      hotspotRepository
    );
    service = new PackageService(packageRepository, hotspotRepository);
  });

  it('lists active packages for a non-archived hotspot', async () => {
    const result = await service.listByHotspot('hotspot-1');

    expect(result).toEqual([
      {
        id: 'package-1',
        hotspotId: 'hotspot-1',
        name: '1 Hour',
        durationMinutes: 60,
        priceUsd: '1.50',
        priceNativeToken: '0.05',
        maxDevices: 1,
        isActive: true
      }
    ]);
  });

  it('rejects package listing for archived hotspots', async () => {
    await expect(service.listByHotspot('hotspot-2')).rejects.toMatchObject<AppError>({
      statusCode: 404,
      code: 'HOTSPOT_NOT_FOUND'
    });
  });

  it('allows a hotspot owner to create a package', async () => {
    const result = await service.create(
      { id: 'owner-1', role: UserRole.NODE_OWNER },
      {
        hotspotId: 'hotspot-1',
        name: '2 Hours',
        durationMinutes: 120,
        priceUsd: '2.50',
        priceNativeToken: '0.08',
        maxDevices: 2
      }
    );

    expect(result).toEqual({
      id: 'package-4',
      hotspotId: 'hotspot-1',
      name: '2 Hours'
    });
  });

  it('rejects package creation by a non-owner node owner', async () => {
    await expect(
      service.create(
        { id: 'owner-2', role: UserRole.NODE_OWNER },
        {
          hotspotId: 'hotspot-1',
          name: '2 Hours',
          durationMinutes: 120,
          priceUsd: '2.50',
          priceNativeToken: '0.08',
          maxDevices: 2
        }
      )
    ).rejects.toMatchObject<AppError>({
      statusCode: 403,
      code: 'FORBIDDEN'
    });
  });

  it('allows an admin to update a package', async () => {
    const result = await service.update({ id: 'admin-1', role: UserRole.ADMIN }, 'package-1', {
      isActive: false
    });

    expect(result).toEqual({
      id: 'package-1',
      isActive: false,
      updatedAt: '2026-04-23T01:00:00.000Z'
    });
  });

  it('allows the hotspot owner to update a package', async () => {
    const result = await service.update({ id: 'owner-1', role: UserRole.NODE_OWNER }, 'package-1', {
      name: 'Updated 1 Hour'
    });

    expect(result).toEqual({
      id: 'package-1',
      isActive: true,
      updatedAt: '2026-04-23T01:00:00.000Z'
    });
  });

  it('rejects regular users updating packages', async () => {
    await expect(
      service.update({ id: 'user-1', role: UserRole.USER }, 'package-1', {
        isActive: false
      })
    ).rejects.toMatchObject<AppError>({
      statusCode: 403,
      code: 'FORBIDDEN'
    });
  });
});
