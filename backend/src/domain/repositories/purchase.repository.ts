import { PurchaseEntity } from '../entities';
import { HotspotStatus, PaymentStatus } from '../enums';

export type CreatePendingPurchaseInput = {
  userId: string;
  packageId: string;
  expiresAt: Date;
};

export type ConfirmPurchaseInput = {
  purchaseId: string;
  txHash: string;
};

export type PurchaseWithAccessDetails = PurchaseEntity & {
  package: {
    id: string;
    durationMinutes: number;
    isActive: boolean;
    hotspotId: string;
    hotspot: {
      id: string;
      ownerId: string;
      status: HotspotStatus;
      isOnline: boolean;
    };
  };
};

export interface PurchaseRepository {
  createPending(input: CreatePendingPurchaseInput): Promise<PurchaseEntity>;
  findByIdWithAccessDetails(id: string): Promise<PurchaseWithAccessDetails | null>;
  findLatestPending(userId: string, packageId: string, now: Date): Promise<PurchaseEntity | null>;
  findByTxHash(txHash: string): Promise<PurchaseEntity | null>;
  updateStatus(id: string, status: PaymentStatus): Promise<PurchaseEntity>;
  confirm(input: ConfirmPurchaseInput): Promise<PurchaseEntity>;
}
