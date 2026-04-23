import { beforeEach, describe, expect, it } from 'vitest';
import { HotspotService } from '../src/application/hotspots/hotspot.service';
import { HotspotEntity } from '../src/domain/entities';
import { HotspotSortOption, HotspotStatus, UserRole } from '../src/domain/enums';
import {
  CreateHotspotInput,
  HotspotListQuery,
  HotspotRepository,
  HotspotWithOwner,
  UpdateHotspotInput
} from '../src/domain/repositories/hotspot.repository';
import { AppError } from '../src/shared/errors';

class InMemoryHotspotRepository implements HotspotRepository {
  private hotspots = new Map<string, HotspotWithOwner>();

  constructor(seed: HotspotWithOwner[] = []) {
    seed.forEach((hotspot) => this.hotspots.set(hotspot.id, hotspot));
  }

  async list(query: HotspotListQuery) {
    let items = Array.from(this.hotspots.values()).filter((hotspot) =>
      query.status ? hotspot.status === query.status : hotspot.status !== HotspotStatus.ARCHIVED
    );

    if (query.city) {
      items = items.filter((hotspot) => hotspot.city.toLowerCase() === query.city?.toLowerCase());
    }

    if (query.search) {
      const search = query.search.toLowerCase();
      items = items.filter(
        (hotspot) =>
          hotspot.title.toLowerCase().includes(search) ||
          hotspot.description.toLowerCase().includes(search) ||
          hotspot.address.toLowerCase().includes(search)
      );
    }

    if (typeof query.minPrice === 'number') {
      items = items.filter((hotspot) => hotspot.pricePerHour >= query.minPrice!);
    }

    if (typeof query.maxPrice === 'number') {
      items = items.filter((hotspot) => hotspot.pricePerHour <= query.maxPrice!);
    }

    if (typeof query.minSpeed === 'number') {
      items = items.filter((hotspot) => hotspot.downloadSpeed >= query.minSpeed!);
    }

    if (query.sort === HotspotSortOption.PRICE) {
      items = items.sort((a, b) => a.pricePerHour - b.pricePerHour);
    }

    if (query.sort === HotspotSortOption.RATING) {
      items = items.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    }

    const totalItems = items.length;
    const start = (query.page - 1) * query.limit;

    return {
      items: items.slice(start, start + query.limit),
      totalItems
    };
  }

  async findById(id: string): Promise<HotspotWithOwner | null> {
    return this.hotspots.get(id) ?? null;
  }

  async create(input: CreateHotspotInput): Promise<HotspotEntity> {
    const now = new Date('2026-04-23T00:00:00.000Z');
    const hotspot: HotspotWithOwner = {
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
      isOnline: input.status === HotspotStatus.ACTIVE,
      status: input.status ?? HotspotStatus.DRAFT,
      createdAt: now,
      updatedAt: now,
      archivedAt: null,
      owner: {
        id: input.ownerId,
        name: 'Owner'
      },
      rating: 0,
      reviewCount: 0
    };

    this.hotspots.set(hotspot.id, hotspot);
    return hotspot;
  }

  async update(id: string, input: UpdateHotspotInput): Promise<HotspotEntity> {
    const hotspot = this.hotspots.get(id);

    if (!hotspot) {
      throw new Error('Hotspot not found');
    }

    const updated: HotspotWithOwner = {
      ...hotspot,
      ...input,
      updatedAt: new Date('2026-04-23T01:00:00.000Z')
    };

    this.hotspots.set(id, updated);
    return updated;
  }

  async archive(id: string, archivedAt: Date): Promise<HotspotEntity> {
    const hotspot = this.hotspots.get(id);

    if (!hotspot) {
      throw new Error('Hotspot not found');
    }

    const archived: HotspotWithOwner = {
      ...hotspot,
      status: HotspotStatus.ARCHIVED,
      isOnline: false,
      archivedAt,
      updatedAt: archivedAt
    };

    this.hotspots.set(id, archived);
    return archived;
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
    rating: 4.5,
    reviewCount: 2,
    ...overrides
  };
};

describe('HotspotService', () => {
  let repository: InMemoryHotspotRepository;
  let service: HotspotService;

  beforeEach(() => {
    repository = new InMemoryHotspotRepository([
      makeHotspot(),
      makeHotspot({
        id: 'hotspot-2',
        title: 'Archived WiFi',
        status: HotspotStatus.ARCHIVED,
        archivedAt: new Date('2026-04-23T01:00:00.000Z')
      })
    ]);
    service = new HotspotService(repository);
  });

  it('lists public hotspots and hides archived items by default', async () => {
    const result = await service.list({ page: 1, limit: 12 });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      id: 'hotspot-1',
      title: 'Cafe WiFi',
      rating: 4.5,
      reviewCount: 2
    });
    expect(result.pagination).toEqual({
      page: 1,
      limit: 12,
      totalItems: 1,
      totalPages: 1
    });
  });

  it('returns hotspot detail with owner summary', async () => {
    const result = await service.getById('hotspot-1');

    expect(result).toMatchObject({
      id: 'hotspot-1',
      title: 'Cafe WiFi',
      rating: 4.5,
      reviewCount: 2,
      owner: {
        id: 'owner-1',
        name: 'Owner User'
      }
    });
  });

  it('falls back to zero rating summary when a hotspot has no ratings', async () => {
    repository = new InMemoryHotspotRepository([
      makeHotspot({
        rating: 0,
        reviewCount: 0
      })
    ]);
    service = new HotspotService(repository);

    const result = await service.getById('hotspot-1');

    expect(result).toMatchObject({
      rating: 0,
      reviewCount: 0
    });
  });

  it('allows node owners to create hotspots', async () => {
    const result = await service.create(
      { id: 'owner-2', role: UserRole.NODE_OWNER },
      {
        title: 'Home Fiber WiFi',
        description: 'Reliable home fiber hotspot',
        city: 'Ankara',
        address: 'Second street 2',
        latitude: 39.91,
        longitude: 32.86,
        pricePerHour: 2,
        downloadSpeed: 200,
        uploadSpeed: 50,
        status: HotspotStatus.ACTIVE
      }
    );

    expect(result).toEqual({
      id: 'hotspot-3',
      ownerId: 'owner-2',
      title: 'Home Fiber WiFi',
      status: HotspotStatus.ACTIVE,
      createdAt: '2026-04-23T00:00:00.000Z'
    });
  });

  it('rejects regular users creating hotspots', async () => {
    await expect(
      service.create(
        { id: 'user-1', role: UserRole.USER },
        {
          title: 'Home Fiber WiFi',
          description: 'Reliable home fiber hotspot',
          city: 'Ankara',
          address: 'Second street 2',
          latitude: 39.91,
          longitude: 32.86,
          pricePerHour: 2,
          downloadSpeed: 200,
          uploadSpeed: 50
        }
      )
    ).rejects.toMatchObject<AppError>({
      statusCode: 403,
      code: 'FORBIDDEN'
    });
  });

  it('allows the owner to update their hotspot', async () => {
    const result = await service.update(
      { id: 'owner-1', role: UserRole.NODE_OWNER },
      'hotspot-1',
      { status: HotspotStatus.OFFLINE, isOnline: false }
    );

    expect(result).toEqual({
      id: 'hotspot-1',
      status: HotspotStatus.OFFLINE,
      updatedAt: '2026-04-23T01:00:00.000Z'
    });
  });

  it('rejects cross-owner hotspot updates', async () => {
    await expect(
      service.update(
        { id: 'owner-2', role: UserRole.NODE_OWNER },
        'hotspot-1',
        { status: HotspotStatus.SUSPENDED }
      )
    ).rejects.toMatchObject<AppError>({
      statusCode: 403,
      code: 'FORBIDDEN'
    });
  });

  it('allows admins to archive any hotspot', async () => {
    const result = await service.archive({ id: 'admin-1', role: UserRole.ADMIN }, 'hotspot-1');

    expect(result).toEqual({
      id: 'hotspot-1',
      status: HotspotStatus.ARCHIVED
    });
  });
});
