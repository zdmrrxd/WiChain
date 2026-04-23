import { UserRole } from '../../domain/enums';

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  role: UserRole.USER | UserRole.NODE_OWNER;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type AuthUserDto = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  walletAddress: string | null;
  createdAt?: string;
};

export type LoginResult = {
  accessToken: string;
  refreshToken: string;
  user: AuthUserDto;
};

export type AuthTokenPayload = {
  sub: string;
  role: UserRole;
  email: string;
};
