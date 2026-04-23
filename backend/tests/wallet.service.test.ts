import { beforeEach, describe, expect, it } from 'vitest';
import { WalletService } from '../src/application/wallet/wallet.service';
import { UserEntity } from '../src/domain/entities';
import { UserRole } from '../src/domain/enums';
import { CreateUserInput, UserRepository } from '../src/domain/repositories/user.repository';
import { AppError } from '../src/shared/errors';

class InMemoryUserRepository implements UserRepository {
  private users = new Map<string, UserEntity>();

  constructor(seed: UserEntity[]) {
    seed.forEach((user) => this.users.set(user.id, user));
  }

  async create(input: CreateUserInput): Promise<UserEntity> {
    const user = makeUser({
      id: `user-${this.users.size + 1}`,
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      role: input.role
    });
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

const makeUser = (overrides: Partial<UserEntity> = {}): UserEntity => {
  const now = new Date('2026-04-23T00:00:00.000Z');

  return {
    id: 'user-1',
    name: 'Demo User',
    email: 'demo@example.com',
    passwordHash: 'hash',
    walletAddress: null,
    role: UserRole.USER,
    createdAt: now,
    updatedAt: now,
    ...overrides
  };
};

describe('WalletService', () => {
  let repository: InMemoryUserRepository;
  let service: WalletService;

  beforeEach(() => {
    repository = new InMemoryUserRepository([makeUser()]);
    service = new WalletService(repository);
  });

  it('connects a wallet address to the authenticated user', async () => {
    const result = await service.connect(
      { id: 'user-1' },
      { walletAddress: '0xABCDEFabcdefABCDEFabcdefABCDEFabcdefABCD' }
    );

    expect(result).toEqual({
      walletAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd'
    });
  });

  it('allows reconnecting the same wallet for the same user', async () => {
    repository = new InMemoryUserRepository([
      makeUser({
        walletAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd'
      })
    ]);
    service = new WalletService(repository);

    const result = await service.connect(
      { id: 'user-1' },
      { walletAddress: '0xABCDEFabcdefABCDEFabcdefABCDEFabcdefABCD' }
    );

    expect(result.walletAddress).toBe('0xabcdefabcdefabcdefabcdefabcdefabcdefabcd');
  });

  it('rejects wallet addresses already used by another user', async () => {
    repository = new InMemoryUserRepository([
      makeUser(),
      makeUser({
        id: 'user-2',
        email: 'other@example.com',
        walletAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd'
      })
    ]);
    service = new WalletService(repository);

    await expect(
      service.connect({ id: 'user-1' }, { walletAddress: '0xABCDEFabcdefABCDEFabcdefABCDEFabcdefABCD' })
    ).rejects.toMatchObject<AppError>({
      statusCode: 409,
      code: 'WALLET_ALREADY_CONNECTED'
    });
  });
});
