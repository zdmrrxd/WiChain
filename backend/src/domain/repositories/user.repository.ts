import { UserEntity } from '../entities';
import { UserRole } from '../enums';

export type CreateUserInput = {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole.USER | UserRole.NODE_OWNER;
};

export interface UserRepository {
  create(input: CreateUserInput): Promise<UserEntity>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findById(id: string): Promise<UserEntity | null>;
  findByWalletAddress(walletAddress: string): Promise<UserEntity | null>;
  updateWalletAddress(userId: string, walletAddress: string): Promise<UserEntity>;
}
