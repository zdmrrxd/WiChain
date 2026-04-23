import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../../infrastructure/config/env';
import { AppError } from '../../shared/errors';
import { AuthTokenPayload } from './auth.dto';

export class TokenService {
  signAccessToken(payload: AuthTokenPayload) {
    return this.sign(payload, env.JWT_ACCESS_SECRET, env.JWT_ACCESS_EXPIRES_IN);
  }

  signRefreshToken(payload: AuthTokenPayload) {
    return this.sign(payload, env.JWT_REFRESH_SECRET, env.JWT_REFRESH_EXPIRES_IN);
  }

  verifyAccessToken(token: string) {
    return this.verify(token, env.JWT_ACCESS_SECRET);
  }

  verifyRefreshToken(token: string) {
    return this.verify(token, env.JWT_REFRESH_SECRET);
  }

  private sign(payload: AuthTokenPayload, secret: string, expiresIn: string) {
    const options: SignOptions = { expiresIn: expiresIn as SignOptions['expiresIn'] };
    return jwt.sign(payload, secret, options);
  }

  private verify(token: string, secret: string): AuthTokenPayload {
    try {
      const payload = jwt.verify(token, secret);

      if (!this.isAuthTokenPayload(payload)) {
        throw new AppError('Invalid token', 'INVALID_TOKEN', 401);
      }

      return payload;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError('Invalid or expired token', 'INVALID_TOKEN', 401);
    }
  }

  private isAuthTokenPayload(payload: unknown): payload is AuthTokenPayload {
    if (!payload || typeof payload !== 'object') {
      return false;
    }

    const candidate = payload as Partial<AuthTokenPayload>;
    return (
      typeof candidate.sub === 'string' &&
      typeof candidate.email === 'string' &&
      typeof candidate.role === 'string'
    );
  }
}
