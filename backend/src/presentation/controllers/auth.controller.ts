import { AuthService } from '../../application/auth/auth.service';
import { PasswordService } from '../../application/auth/password.service';
import { TokenService } from '../../application/auth/token.service';
import { PrismaUserRepository } from '../../infrastructure/repositories/prisma-user.repository';
import { asyncHandler } from '../../shared/async-handler';
import { created, ok } from '../../shared/http';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const authService = new AuthService(new PrismaUserRepository(), new PasswordService(), new TokenService());

export const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  return created(res, user);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  return ok(res, result);
});

export const refresh = asyncHandler(async (req, res) => {
  const result = await authService.refresh(req.body.refreshToken);
  return ok(res, result);
});

export const getMe = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const user = await authService.getMe(authReq.user.sub);
  return ok(res, user);
});
