import { SessionService } from '../../application/sessions/session.service';
import { PrismaPurchaseRepository } from '../../infrastructure/repositories/prisma-purchase.repository';
import { PrismaSessionRepository } from '../../infrastructure/repositories/prisma-session.repository';
import { asyncHandler } from '../../shared/async-handler';
import { ok } from '../../shared/http';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const sessionService = new SessionService(new PrismaSessionRepository(), new PrismaPurchaseRepository());

export const startSession = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await sessionService.start({ id: authReq.user.sub }, req.body);
  return ok(res, result);
});

export const endSession = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await sessionService.end({ id: authReq.user.sub }, req.body);
  return ok(res, result);
});

export const getActiveSession = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await sessionService.getActive({ id: authReq.user.sub });
  return ok(res, result);
});
