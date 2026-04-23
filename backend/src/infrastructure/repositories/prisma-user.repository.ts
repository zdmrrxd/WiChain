import { Prisma, User as PrismaUser } from '@prisma/client';
import { UserEntity } from '../../domain/entities';
import { UserRole } from '../../domain/enums';
import { CreateUserInput, UserRepository } from '../../domain/repositories/user.repository';
import { AppError } from '../../shared/errors';
import { prisma } from '../database/prisma';

export class PrismaUserRepository implements UserRepository {
  async create(input: CreateUserInput): Promise<UserEntity> {
    try {
      const user = await prisma.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash: input.passwordHash,
          role: input.role
        }
      });

      return this.toEntity(user);
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new AppError('Email is already registered', 'EMAIL_ALREADY_EXISTS', 409);
      }

      throw error;
    }
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await prisma.user.findUnique({ where: { email } });
    return user ? this.toEntity(user) : null;
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? this.toEntity(user) : null;
  }

  async findByWalletAddress(walletAddress: string): Promise<UserEntity | null> {
    const user = await prisma.user.findUnique({ where: { walletAddress } });
    return user ? this.toEntity(user) : null;
  }

  async updateWalletAddress(userId: string, walletAddress: string): Promise<UserEntity> {
    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: { walletAddress }
      });

      return this.toEntity(user);
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new AppError('Wallet address is already connected to another user', 'WALLET_ALREADY_CONNECTED', 409);
      }

      throw error;
    }
  }

  private toEntity(user: PrismaUser): UserEntity {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      walletAddress: user.walletAddress,
      role: user.role as UserRole,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}

export const isUniqueConstraintError = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
