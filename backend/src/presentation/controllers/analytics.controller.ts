import { AnalyticsService } from '../../application/analytics/analytics.service';
import { UserRole } from '../../domain/enums';
import { PrismaAnalyticsRepository } from '../../infrastructure/repositories/prisma-analytics.repository';
import { asyncHandler } from '../../shared/async-handler';
import { ok } from '../../shared/http';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const analyticsService = new AnalyticsService(new PrismaAnalyticsRepository());

export const getOwnerAnalytics = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await analyticsService.getOwnerAnalytics({
    id: authReq.user.sub,
    role: authReq.user.role as UserRole
  });
  return ok(res, result);
});
