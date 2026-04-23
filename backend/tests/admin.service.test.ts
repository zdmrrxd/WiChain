import { describe, expect, it } from 'vitest';
import { AdminService } from '../src/application/admin/admin.service';
import { HotspotStatus, UserRole } from '../src/domain/enums';
import {
  AdminListQuery,
  AdminRepository,
  PaginatedAdminHotspots,
  PaginatedAdminUsers
} from '../src/domain/repositories/admin.repository';
import { AppError } from '../src/shared/errors';

class InMemoryAdminRepository implements AdminRepository {
  async listUsers(query: AdminListQuery): Promise<PaginatedAdminUsers> {
    const users = [
      {
        id: 'user-1',
        name: 'Admin User',
        email: 'admin@example.com',
        role: UserRole.ADMIN,
        createdAt: new Date('2026-04-23T00:00:00.000Z')
      },
      {
        id: 'user-2',
        name: 'Node Owner',
        email: 'owner@example.com',
        role: UserRole.NODE_OWNER,
        createdAt: new Date('2026-04-24T00:00:00.000Z')
      }
    ];
    const start = (query.page - 1) * query.limit;

    return {
      items: users.slice(start, start + query.limit),
      totalItems: users.length
    };
  }

  async listHotspots(query: AdminListQuery): Promise<PaginatedAdminHotspots> {
    const hotspots = [
      {
        id: 'hotspot-1',
        title: 'Cafe WiFi',
        status: HotspotStatus.ACTIVE,
        ownerId: 'owner-1'
      },
      {
        id: 'hotspot-2',
        title: 'Home Fiber',
        status: HotspotStatus.DRAFT,
        ownerId: 'owner-2'
      }
    ];
    const start = (query.page - 1) * query.limit;

    return {
      items: hotspots.slice(start, start + query.limit),
      totalItems: hotspots.length
    };
  }
}

describe('AdminService', () => {
  it('lists users for admins with pagination metadata', async () => {
    const service = new AdminService(new InMemoryAdminRepository());

    const result = await service.listUsers({ id: 'admin-1', role: UserRole.ADMIN }, { page: 1, limit: 1 });

    expect(result).toEqual({
      items: [
        {
          id: 'user-1',
          name: 'Admin User',
          email: 'admin@example.com',
          role: UserRole.ADMIN,
          createdAt: '2026-04-23T00:00:00.000Z'
        }
      ],
      pagination: {
        page: 1,
        limit: 1,
        totalItems: 2,
        totalPages: 2
      }
    });
  });

  it('lists hotspots for admins with pagination metadata', async () => {
    const service = new AdminService(new InMemoryAdminRepository());

    const result = await service.listHotspots({ id: 'admin-1', role: UserRole.ADMIN }, { page: 1, limit: 2 });

    expect(result).toEqual({
      items: [
        {
          id: 'hotspot-1',
          title: 'Cafe WiFi',
          status: HotspotStatus.ACTIVE,
          ownerId: 'owner-1'
        },
        {
          id: 'hotspot-2',
          title: 'Home Fiber',
          status: HotspotStatus.DRAFT,
          ownerId: 'owner-2'
        }
      ],
      pagination: {
        page: 1,
        limit: 2,
        totalItems: 2,
        totalPages: 1
      }
    });
  });

  it('rejects non-admin users', async () => {
    const service = new AdminService(new InMemoryAdminRepository());

    await expect(
      service.listUsers({ id: 'owner-1', role: UserRole.NODE_OWNER }, { page: 1, limit: 20 })
    ).rejects.toMatchObject<AppError>({
      statusCode: 403,
      code: 'FORBIDDEN'
    });
  });
});
