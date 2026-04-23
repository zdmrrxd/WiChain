import { describe, expect, it, beforeEach } from 'vitest';
import { AuthService } from '../src/application/auth/auth.service';
import { PasswordService } from '../src/application/auth/password.service';
import { TokenService } from '../src/application/auth/token.service';
import { UserEntity } from '../src/domain/entities';
import { UserRole } from '../src/domain/enums';
import { CreateUserInput, UserRepository } from '../src/domain/repositories/user.repository';
import { AppError } from '../src/shared/errors';

class InMemoryUserRepository implements UserRepository {
  private users = new Map<string, UserEntity>();

  async create(input: CreateUserInput): Promise<UserEntity> {
    const user: UserEntity = {
      id: `user-${this.users.size + 1}`,
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      walletAddress: null,
      role: input.role,
      createdAt: new Date('2026-04-23T00:00:00.000Z'),
      updatedAt: new Date('2026-04-23T00:00:00.000Z')
    };

    this.users.set(user.id, user);
    return user;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return Array.from(this.users.values()).find((user) => user.email === email) ?? null;
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.users.get(id) ?? null;
  }

  async findByWalletAddress(walletAddress: string): Promise<UserEntity | null> {
    return Array.from(this.users.values()).find((user) => user.walletAddress === walletAddress) ?? null;
  }

  async updateWalletAddress(userId: string, walletAddress: string): Promise<UserEntity> {
    const user = this.users.get(userId);

    if (!user) {
      throw new Error('User not found');
    }

    const updated = {
      ...user,
      walletAddress
    };
    this.users.set(userId, updated);
    return updated;
  }
}

describe('AuthService', () => {
  let userRepository: InMemoryUserRepository;
  let passwordService: PasswordService;
  let tokenService: TokenService;
  let authService: AuthService;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    passwordService = new PasswordService();
    tokenService = new TokenService();
    authService = new AuthService(userRepository, passwordService, tokenService);
  });

  it('registers a user with a hashed password and normalized email', async () => {
    const result = await authService.register({
      name: 'Ada Lovelace',
      email: 'ADA@example.com',
      password: 'password123',
      role: UserRole.USER
    });

    const storedUser = await userRepository.findByEmail('ada@example.com');

    expect(result).toEqual({
      id: 'user-1',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      role: UserRole.USER,
      createdAt: '2026-04-23T00:00:00.000Z'
    });
    expect(storedUser?.passwordHash).not.toBe('password123');
    expect(storedUser?.passwordHash).toEqual(expect.any(String));
  });

  it('rejects duplicate registration email', async () => {
    await authService.register({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'password123',
      role: UserRole.USER
    });

    await expect(
      authService.register({
        name: 'Ada Two',
        email: 'ADA@example.com',
        password: 'password123',
        role: UserRole.NODE_OWNER
      })
    ).rejects.toMatchObject<AppError>({
      statusCode: 409,
      code: 'EMAIL_ALREADY_EXISTS'
    });
  });

  it('logs in and returns access and refresh tokens', async () => {
    await authService.register({
      name: 'Owner User',
      email: 'owner@example.com',
      password: 'password123',
      role: UserRole.NODE_OWNER
    });

    const result = await authService.login({
      email: 'owner@example.com',
      password: 'password123'
    });

    expect(result.user).toEqual({
      id: 'user-1',
      name: 'Owner User',
      email: 'owner@example.com',
      role: UserRole.NODE_OWNER,
      walletAddress: null
    });
    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.refreshToken).toEqual(expect.any(String));
  });

  it('rejects invalid login credentials', async () => {
    await authService.register({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'password123',
      role: UserRole.USER
    });

    await expect(
      authService.login({
        email: 'ada@example.com',
        password: 'wrong-password'
      })
    ).rejects.toMatchObject<AppError>({
      statusCode: 401,
      code: 'INVALID_CREDENTIALS'
    });
  });

  it('refreshes an access token from a valid refresh token', async () => {
    await authService.register({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'password123',
      role: UserRole.USER
    });
    const loginResult = await authService.login({
      email: 'ada@example.com',
      password: 'password123'
    });

    const result = await authService.refresh(loginResult.refreshToken);

    expect(result.accessToken).toEqual(expect.any(String));
  });

  it('returns the current user profile', async () => {
    await authService.register({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'password123',
      role: UserRole.USER
    });

    const result = await authService.getMe('user-1');

    expect(result).toEqual({
      id: 'user-1',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      role: UserRole.USER,
      walletAddress: null,
      createdAt: '2026-04-23T00:00:00.000Z'
    });
  });
});
