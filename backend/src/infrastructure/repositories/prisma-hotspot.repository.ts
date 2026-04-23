import { Hotspot as PrismaHotspot, Prisma } from '@prisma/client';
import { HotspotEntity } from '../../domain/entities';
import { HotspotSortOption, HotspotStatus } from '../../domain/enums';
import {
  CreateHotspotInput,
  HotspotListQuery,
  HotspotRepository,
  HotspotWithSummary,
  HotspotWithOwner,
  UpdateHotspotInput
} from '../../domain/repositories/hotspot.repository';
import { prisma } from '../database/prisma';

type PrismaHotspotWithOwner = PrismaHotspot & {
  owner: {
    id: string;
    name: string;
  };
  _count: {
    ratings: number;
  };
};

type PrismaHotspotWithCount = PrismaHotspot & {
  _count: {
    ratings: number;
  };
};

export class PrismaHotspotRepository implements HotspotRepository {
  async list(query: HotspotListQuery) {
    const where = this.buildWhere(query);
    const orderBy = this.buildOrderBy(query.sort);
    const skip = (query.page - 1) * query.limit;

    const [items, totalItems] = await prisma.$transaction([
      prisma.hotspot.findMany({
        where,
        orderBy,
        skip,
        take: query.limit,
        include: {
          _count: {
            select: {
              ratings: true
            }
          }
        }
      }),
      prisma.hotspot.count({ where })
    ]);
    const ratingAverages = await this.getRatingAverages(items.map((item) => item.id));
    const mappedItems = items.map((item) => this.toEntityWithSummary(item, ratingAverages.get(item.id) ?? 0));

    return {
      items:
        query.sort === HotspotSortOption.RATING
          ? mappedItems.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
          : mappedItems,
      totalItems
    };
  }

  async findById(id: string): Promise<HotspotWithOwner | null> {
    const hotspot = await prisma.hotspot.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            ratings: true
          }
        }
      }
    });

    if (!hotspot) {
      return null;
    }

    const ratingAverages = await this.getRatingAverages([hotspot.id]);
    return this.toEntityWithOwner(hotspot, ratingAverages.get(hotspot.id) ?? 0);
  }

  async create(input: CreateHotspotInput): Promise<HotspotEntity> {
    const hotspot = await prisma.hotspot.create({
      data: {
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
        status: input.status ?? HotspotStatus.DRAFT,
        isOnline: input.status === HotspotStatus.ACTIVE
      }
    });

    return this.toEntity(hotspot);
  }

  async update(id: string, input: UpdateHotspotInput): Promise<HotspotEntity> {
    const hotspot = await prisma.hotspot.update({
      where: { id },
      data: input
    });

    return this.toEntity(hotspot);
  }

  async archive(id: string, archivedAt: Date): Promise<HotspotEntity> {
    const hotspot = await prisma.hotspot.update({
      where: { id },
      data: {
        status: HotspotStatus.ARCHIVED,
        isOnline: false,
        archivedAt
      }
    });

    return this.toEntity(hotspot);
  }

  private buildWhere(query: HotspotListQuery): Prisma.HotspotWhereInput {
    const where: Prisma.HotspotWhereInput = {
      status: query.status ?? { not: HotspotStatus.ARCHIVED }
    };

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { address: { contains: query.search, mode: 'insensitive' } }
      ];
    }

    if (query.city) {
      where.city = { equals: query.city, mode: 'insensitive' };
    }

    if (typeof query.minPrice === 'number' || typeof query.maxPrice === 'number') {
      where.pricePerHour = {
        ...(typeof query.minPrice === 'number' ? { gte: query.minPrice } : {}),
        ...(typeof query.maxPrice === 'number' ? { lte: query.maxPrice } : {})
      };
    }

    if (typeof query.minSpeed === 'number') {
      where.downloadSpeed = { gte: query.minSpeed };
    }

    if (
      typeof query.lat === 'number' &&
      typeof query.lng === 'number' &&
      typeof query.radiusKm === 'number' &&
      query.radiusKm > 0
    ) {
      const latDelta = query.radiusKm / 111;
      const lngDelta = query.radiusKm / (111 * Math.cos((query.lat * Math.PI) / 180));
      where.latitude = { gte: query.lat - latDelta, lte: query.lat + latDelta };
      where.longitude = { gte: query.lng - lngDelta, lte: query.lng + lngDelta };
    }

    return where;
  }

  private buildOrderBy(sort?: HotspotSortOption): Prisma.HotspotOrderByWithRelationInput {
    switch (sort) {
      case HotspotSortOption.PRICE:
        return { pricePerHour: 'asc' };
      case HotspotSortOption.SPEED:
        return { downloadSpeed: 'desc' };
      case HotspotSortOption.RATING:
        return { createdAt: 'desc' };
      case HotspotSortOption.DISTANCE:
        return { createdAt: 'desc' };
      case HotspotSortOption.NEWEST:
      default:
        return { createdAt: 'desc' };
    }
  }

  private toEntity(hotspot: PrismaHotspot): HotspotEntity {
    return {
      id: hotspot.id,
      ownerId: hotspot.ownerId,
      title: hotspot.title,
      description: hotspot.description,
      city: hotspot.city,
      address: hotspot.address,
      latitude: hotspot.latitude.toNumber(),
      longitude: hotspot.longitude.toNumber(),
      pricePerHour: hotspot.pricePerHour.toNumber(),
      downloadSpeed: hotspot.downloadSpeed.toNumber(),
      uploadSpeed: hotspot.uploadSpeed.toNumber(),
      isOnline: hotspot.isOnline,
      status: hotspot.status as HotspotStatus,
      createdAt: hotspot.createdAt,
      updatedAt: hotspot.updatedAt,
      archivedAt: hotspot.archivedAt
    };
  }

  private async getRatingAverages(hotspotIds: string[]) {
    if (hotspotIds.length === 0) {
      return new Map<string, number>();
    }

    const rows = await prisma.rating.groupBy({
      by: ['hotspotId'],
      where: {
        hotspotId: {
          in: hotspotIds
        }
      },
      _avg: {
        score: true
      }
    });

    return new Map(rows.map((row) => [row.hotspotId, Number((row._avg.score ?? 0).toFixed(1))]));
  }

  private toEntityWithSummary(hotspot: PrismaHotspotWithCount, rating: number): HotspotWithSummary {
    return {
      ...this.toEntity(hotspot),
      rating,
      reviewCount: hotspot._count.ratings
    };
  }

  private toEntityWithOwner(hotspot: PrismaHotspotWithOwner, rating: number): HotspotWithOwner {
    return {
      ...this.toEntityWithSummary(hotspot, rating),
      owner: hotspot.owner
    };
  }
}
