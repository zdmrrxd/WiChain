import { UserEntity } from '../../domain/entities';
import { AuthUserDto } from './auth.dto';

export const toAuthUserDto = (user: UserEntity, includeCreatedAt = false): AuthUserDto => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  walletAddress: user.walletAddress,
  ...(includeCreatedAt ? { createdAt: user.createdAt.toISOString() } : {})
});
