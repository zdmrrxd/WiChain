import { Request, RequestHandler } from 'express';
import { AuthTokenPayload } from '../../application/auth/auth.dto';
import { TokenService } from '../../application/auth/token.service';
import { AppError } from '../../shared/errors';

export type AuthenticatedRequest = Request & {
  user: AuthTokenPayload;
};

const tokenService = new TokenService();

export const authMiddleware: RequestHandler = (req, _res, next) => {
  const header = req.header('authorization');

  if (!header?.startsWith('Bearer ')) {
    next(new AppError('Please log in', 'UNAUTHORIZED', 401));
    return;
  }

  const token = header.slice('Bearer '.length).trim();

  if (!token) {
    next(new AppError('Please log in', 'UNAUTHORIZED', 401));
    return;
  }

  try {
    (req as AuthenticatedRequest).user = tokenService.verifyAccessToken(token);
    next();
  } catch (error) {
    next(error);
  }
};
