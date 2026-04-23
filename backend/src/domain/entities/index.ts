import {
  HotspotStatus,
  PaymentStatus,
  SessionStatus,
  TransactionStatus,
  UserRole
} from '../enums';

export type UserEntity = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  walletAddress: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
};

export type HotspotEntity = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  pricePerHour: number;
  downloadSpeed: number;
  uploadSpeed: number;
  isOnline: boolean;
  status: HotspotStatus;
  createdAt: Date;
  updatedAt: Date;
  archivedAt: Date | null;
};

export type PackageEntity = {
  id: string;
  hotspotId: string;
  name: string;
  durationMinutes: number;
  priceUsd: string | null;
  priceNativeToken: string;
  maxDevices: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type PurchaseEntity = {
  id: string;
  userId: string;
  packageId: string;
  txHash: string | null;
  paymentStatus: PaymentStatus;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type SessionEntity = {
  id: string;
  userId: string;
  purchaseId: string;
  hotspotId: string;
  startedAt: Date | null;
  endedAt: Date | null;
  remainingSeconds: number;
  status: SessionStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type TransactionEntity = {
  id: string;
  userId: string;
  hotspotOwnerId: string;
  amount: string;
  tokenSymbol: string;
  network: string;
  txHash: string;
  status: TransactionStatus;
  createdAt: Date;
};

export type RatingEntity = {
  id: string;
  userId: string;
  hotspotId: string;
  purchaseId: string;
  score: number;
  comment: string | null;
  createdAt: Date;
};
