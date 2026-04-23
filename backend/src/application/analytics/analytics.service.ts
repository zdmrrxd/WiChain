import { UserRole } from '../../domain/enums';
import { AnalyticsRepository } from '../../domain/repositories/analytics.repository';
import { AppError } from '../../shared/errors';
import { AnalyticsActor, OwnerAnalyticsDto } from './analytics.dto';

export class AnalyticsService {
  constructor(private readonly analyticsRepository: AnalyticsRepository) {}

  async getOwnerAnalytics(actor: AnalyticsActor): Promise<OwnerAnalyticsDto> {
    if (actor.role !== UserRole.NODE_OWNER && actor.role !== UserRole.ADMIN) {
      throw new AppError('You do not have access', 'FORBIDDEN', 403);
    }

    const data = await this.analyticsRepository.getOwnerAnalytics({
      ownerId: actor.role === UserRole.NODE_OWNER ? actor.id : undefined
    });

    return {
      summary: {
        totalHotspots: data.totalHotspots,
        totalRevenue: data.totalRevenue,
        totalSessions: data.totalSessions,
        averageRating: data.averageRating
      },
      revenueSeries: data.revenueSeries
    };
  }
}
