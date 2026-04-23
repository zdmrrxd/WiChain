import { PackageService } from '../../application/packages/package.service';
import { UserRole } from '../../domain/enums';
import { PrismaHotspotRepository } from '../../infrastructure/repositories/prisma-hotspot.repository';
import { PrismaPackageRepository } from '../../infrastructure/repositories/prisma-package.repository';
import { asyncHandler } from '../../shared/async-handler';
import { created, ok } from '../../shared/http';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const packageService = new PackageService(new PrismaPackageRepository(), new PrismaHotspotRepository());

export const listPackagesByHotspot = asyncHandler(async (req, res) => {
  const result = await packageService.listByHotspot(String(req.params.id));
  return ok(res, result);
});

export const createPackage = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await packageService.create(
    {
      id: authReq.user.sub,
      role: authReq.user.role as UserRole
    },
    req.body
  );
  return created(res, result);
});

export const updatePackage = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await packageService.update(
    {
      id: authReq.user.sub,
      role: authReq.user.role as UserRole
    },
    String(req.params.id),
    req.body
  );
  return ok(res, result);
});
