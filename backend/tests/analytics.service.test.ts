import { describe, expect, it } from 'vitest';
import { AnalyticsService } from '../src/application/analytics/analytics.service';
import {
  AnalyticsRepository,
  AnalyticsScope,
  OwnerAnalyticsData
} from '../src/domain/repositories/analytics.repository';
import { UserRole } from '../src/domain/enums';
import { AppError } from '../src/shared/errors';

class InMemoryAnalyticsRepository implements AnalyticsRepository {
  lastScope: AnalyticsScope | null = null;

  constructor(private readonly data: OwnerAnalyticsData) {}

  async getOwnerAnalytics(scope: AnalyticsScope): Promise<OwnerAnalyticsData> {
    this.lastScope = scope;
    return this.data;
  }
}

const analyticsData: OwnerAnalyticsData = {
  totalHotspots: 3,
  totalRevenue: '12.40',
  totalSessions: 19,
  averageRating: 4.6,
  revenueSeries: [
    {
      date: '2026-04-23',
      value: '1.25'
    },
    {
      date: '2026-04-24',
      value: '11.15'
    }
  ]
};

describe('AnalyticsService', () => {
  it('returns owner analytics scoped to a node owner', async () => {
    const repository = new InMemoryAnalyticsRepository(analyticsData);
    const service = new AnalyticsService(repository);

    const result = await service.getOwnerAnalytics({
      id: 'owner-1',
      role: UserRole.NODE_OWNER
    });

    expect(repository.lastScope).toEqual({
      ownerId: 'owner-1'
    });
    expect(result).toEqual({
      summary: {
        totalHotspots: 3,
        totalRevenue: '12.40',
        totalSessions: 19,
        averageRating: 4.6
      },
      revenueSeries: analyticsData.revenueSeries
    });
  });

  it('returns platform-wide analytics for admins', async () => {
    const repository = new InMemoryAnalyticsRepository(analyticsData);
    const service = new AnalyticsService(repository);

    await service.getOwnerAnalytics({
      id: 'admin-1',
      role: UserRole.ADMIN
    });

    expect(repository.lastScope).toEqual({
      ownerId: undefined
    });
  });

  it('rejects regular users', async () => {
    const repository = new InMemoryAnalyticsRepository(analyticsData);
    const service = new AnalyticsService(repository);

    await expect(
      service.getOwnerAnalytics({
        id: 'user-1',
        role: UserRole.USER
      })
    ).rejects.toMatchObject<AppError>({
      statusCode: 403,
      code: 'FORBIDDEN'
    });
  });
});
