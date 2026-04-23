import { Purchase as PrismaPurchase } from '@prisma/client';
import { PurchaseEntity } from '../../domain/entities';
import { HotspotStatus, PaymentStatus } from '../../domain/enums';
import {
  ConfirmPurchaseInput,
  CreatePendingPurchaseInput,
  PurchaseRepository,
  PurchaseWithAccessDetails
} from '../../domain/repositories/purchase.repository';
import { AppError } from '../../shared/errors';
import { isUniqueConstraintError } from './prisma-user.repository';
import { prisma } from '../database/prisma';

export class PrismaPurchaseRepository implements PurchaseRepository {
  async createPending(input: CreatePendingPurchaseInput): Promise<PurchaseEntity> {
    const purchase = await prisma.purchase.create({
      data: {
        userId: input.userId,
        packageId: input.packageId,
        paymentStatus: PaymentStatus.PENDING,
        expiresAt: input.expiresAt
      }
    });

    return this.toEntity(purchase);
  }

  async findByIdWithAccessDetails(id: string): Promise<PurchaseWithAccessDetails | null> {
    const purchase = await prisma.purchase.findUnique({
      where: { id },
      include: {
        package: {
          select: {
            id: true,
            durationMinutes: true,
            isActive: true,
            hotspotId: true,
            hotspot: {
              select: {
                id: true,
                ownerId: true,
                status: true,
                isOnline: true
              }
            }
          }
        }
      }
    });

    if (!purchase) {
      return null;
    }

    return {
      ...this.toEntity(purchase),
      package: {
        ...purchase.package,
        hotspot: {
          ...purchase.package.hotspot,
          status: purchase.package.hotspot.status as HotspotStatus
        }
      }
    };
  }

  async findLatestPending(userId: string, packageId: string, now: Date): Promise<PurchaseEntity | null> {
    const purchase = await prisma.purchase.findFirst({
      where: {
        userId,
        packageId,
        paymentStatus: PaymentStatus.PENDING,
        expiresAt: {
          gt: now
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return purchase ? this.toEntity(purchase) : null;
  }

  async findByTxHash(txHash: string): Promise<PurchaseEntity | null> {
    const purchase = await prisma.purchase.findUnique({
      where: { txHash }
    });

    return purchase ? this.toEntity(purchase) : null;
  }

  async updateStatus(id: string, status: PaymentStatus): Promise<PurchaseEntity> {
    const purchase = await prisma.purchase.update({
      where: { id },
      data: {
        paymentStatus: status
      }
    });

    return this.toEntity(purchase);
  }

  async confirm(input: ConfirmPurchaseInput): Promise<PurchaseEntity> {
    try {
      const purchase = await prisma.purchase.update({
        where: { id: input.purchaseId },
        data: {
          txHash: input.txHash,
          paymentStatus: PaymentStatus.CONFIRMED
        }
      });

      return this.toEntity(purchase);
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new AppError('Transaction has already been processed', 'DUPLICATE_TRANSACTION', 409);
      }

      throw error;
    }
  }

  private toEntity(purchase: PrismaPurchase): PurchaseEntity {
    return {
      id: purchase.id,
      userId: purchase.userId,
      packageId: purchase.packageId,
      txHash: purchase.txHash,
      paymentStatus: purchase.paymentStatus as PaymentStatus,
      expiresAt: purchase.expiresAt,
      createdAt: purchase.createdAt,
      updatedAt: purchase.updatedAt
    };
  }
}
