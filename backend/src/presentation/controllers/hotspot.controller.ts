import { HotspotService } from '../../application/hotspots/hotspot.service';
import { UserRole } from '../../domain/enums';
import { PrismaHotspotRepository } from '../../infrastructure/repositories/prisma-hotspot.repository';
import { asyncHandler } from '../../shared/async-handler';
import { created, ok } from '../../shared/http';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const hotspotService = new HotspotService(new PrismaHotspotRepository());

export const listHotspots = asyncHandler(async (req, res) => {
  const result = await hotspotService.list(req.query);
  return ok(res, result);
});

export const getHotspotById = asyncHandler(async (req, res) => {
  const result = await hotspotService.getById(String(req.params.id));
  return ok(res, result);
});

export const createHotspot = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await hotspotService.create(
    {
      id: authReq.user.sub,
      role: authReq.user.role as UserRole
    },
    req.body
  );
  return created(res, result);
});

export const updateHotspot = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await hotspotService.update(
    {
      id: authReq.user.sub,
      role: authReq.user.role as UserRole
    },
    String(req.params.id),
    req.body
  );
  return ok(res, result);
});

export const deleteHotspot = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await hotspotService.archive(
    {
      id: authReq.user.sub,
      role: authReq.user.role as UserRole
    },
    String(req.params.id)
  );
  return ok(res, result);
});
