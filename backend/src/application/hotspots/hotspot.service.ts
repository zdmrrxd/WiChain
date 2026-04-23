import { HotspotSortOption, HotspotStatus, UserRole } from '../../domain/enums';
import { HotspotRepository } from '../../domain/repositories/hotspot.repository';
import { AppError } from '../../shared/errors';
import { toHotspotDetailDto, toHotspotListItemDto } from './hotspot.mapper';
import { Actor, CreateHotspotDto, ListHotspotsDto, UpdateHotspotDto } from './hotspot.dto';

export class HotspotService {
  constructor(private readonly hotspotRepository: HotspotRepository) {}

  async list(query: ListHotspotsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const result = await this.hotspotRepository.list({
      ...query,
      page,
      limit,
      sort: query.sort ?? HotspotSortOption.NEWEST
    });
    const currentLocation =
      typeof query.lat === 'number' && typeof query.lng === 'number' ? { lat: query.lat, lng: query.lng } : undefined;

    return {
      items: result.items.map((hotspot) => toHotspotListItemDto(hotspot, currentLocation)),
      pagination: {
        page,
        limit,
        totalItems: result.totalItems,
        totalPages: Math.ceil(result.totalItems / limit)
      }
    };
  }

  async getById(id: string) {
    const hotspot = await this.hotspotRepository.findById(id);

    if (!hotspot || hotspot.status === HotspotStatus.ARCHIVED) {
      throw new AppError('Resource not found', 'HOTSPOT_NOT_FOUND', 404);
    }

    return toHotspotDetailDto(hotspot);
  }

  async create(actor: Actor, input: CreateHotspotDto) {
    this.assertCanCreate(actor);

    const hotspot = await this.hotspotRepository.create({
      ownerId: actor.id,
      ...input,
      status: input.status ?? HotspotStatus.DRAFT
    });

    return {
      id: hotspot.id,
      ownerId: hotspot.ownerId,
      title: hotspot.title,
      status: hotspot.status,
      createdAt: hotspot.createdAt.toISOString()
    };
  }

  async update(actor: Actor, id: string, input: UpdateHotspotDto) {
    const hotspot = await this.hotspotRepository.findById(id);

    if (!hotspot || hotspot.status === HotspotStatus.ARCHIVED) {
      throw new AppError('Resource not found', 'HOTSPOT_NOT_FOUND', 404);
    }

    this.assertCanManage(actor, hotspot.ownerId);

    const updated = await this.hotspotRepository.update(id, input);

    return {
      id: updated.id,
      status: updated.status,
      updatedAt: updated.updatedAt.toISOString()
    };
  }

  async archive(actor: Actor, id: string) {
    const hotspot = await this.hotspotRepository.findById(id);

    if (!hotspot || hotspot.status === HotspotStatus.ARCHIVED) {
      throw new AppError('Resource not found', 'HOTSPOT_NOT_FOUND', 404);
    }

    this.assertCanManage(actor, hotspot.ownerId);

    const archived = await this.hotspotRepository.archive(id, new Date());

    return {
      id: archived.id,
      status: archived.status
    };
  }

  private assertCanCreate(actor: Actor) {
    if (actor.role !== UserRole.NODE_OWNER && actor.role !== UserRole.ADMIN) {
      throw new AppError('You do not have access', 'FORBIDDEN', 403);
    }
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
