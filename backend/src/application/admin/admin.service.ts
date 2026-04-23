import { UserRole } from '../../domain/enums';
import { AdminRepository } from '../../domain/repositories/admin.repository';
import { AppError } from '../../shared/errors';
import { AdminActor, AdminListDto } from './admin.dto';

export class AdminService {
  constructor(private readonly adminRepository: AdminRepository) {}

  async listUsers(actor: AdminActor, query: AdminListDto) {
    this.assertAdmin(actor);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.adminRepository.listUsers({ page, limit });

    return {
      items: result.items.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt.toISOString()
      })),
      pagination: {
        page,
        limit,
        totalItems: result.totalItems,
        totalPages: Math.ceil(result.totalItems / limit)
      }
    };
  }

  async listHotspots(actor: AdminActor, query: AdminListDto) {
    this.assertAdmin(actor);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.adminRepository.listHotspots({ page, limit });

    return {
      items: result.items,
      pagination: {
        page,
        limit,
        totalItems: result.totalItems,
        totalPages: Math.ceil(result.totalItems / limit)
      }
    };
  }

  private assertAdmin(actor: AdminActor) {
    if (actor.role !== UserRole.ADMIN) {
      throw new AppError('You do not have access', 'FORBIDDEN', 403);
    }
  }
}
