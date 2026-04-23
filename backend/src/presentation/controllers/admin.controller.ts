import { AdminListDto } from '../../application/admin/admin.dto';
import { AdminService } from '../../application/admin/admin.service';
import { UserRole } from '../../domain/enums';
import { PrismaAdminRepository } from '../../infrastructure/repositories/prisma-admin.repository';
import { asyncHandler } from '../../shared/async-handler';
import { ok } from '../../shared/http';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const adminService = new AdminService(new PrismaAdminRepository());

export const listAdminUsers = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await adminService.listUsers(
    {
      id: authReq.user.sub,
      role: authReq.user.role as UserRole
    },
    req.query as unknown as AdminListDto
  );
  return ok(res, result);
});

export const listAdminHotspots = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await adminService.listHotspots(
    {
      id: authReq.user.sub,
      role: authReq.user.role as UserRole
    },
    req.query as unknown as AdminListDto
  );
  return ok(res, result);
});
