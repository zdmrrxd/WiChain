import { HotspotStatus, UserRole } from '../../domain/enums';
import { AdminListQuery, AdminRepository } from '../../domain/repositories/admin.repository';
import { prisma } from '../database/prisma';

export class PrismaAdminRepository implements AdminRepository {
  async listUsers(query: AdminListQuery) {
    const skip = (query.page - 1) * query.limit;
    const [items, totalItems] = await prisma.$transaction([
      prisma.user.findMany({
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: query.limit,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      }),
      prisma.user.count()
    ]);

    return {
      items: items.map((user) => ({
        ...user,
        role: user.role as UserRole
      })),
      totalItems
    };
  }

  async listHotspots(query: AdminListQuery) {
    const skip = (query.page - 1) * query.limit;
    const [items, totalItems] = await prisma.$transaction([
      prisma.hotspot.findMany({
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: query.limit,
        select: {
          id: true,
          title: true,
          status: true,
          ownerId: true
        }
      }),
      prisma.hotspot.count()
    ]);

    return {
      items: items.map((hotspot) => ({
        ...hotspot,
        status: hotspot.status as HotspotStatus
      })),
      totalItems
    };
  }
}
