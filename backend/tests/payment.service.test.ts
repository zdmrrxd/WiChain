import { beforeEach, describe, expect, it } from 'vitest';
import { PaymentVerifier } from '../src/application/payments/payment.dto';
import { PaymentService } from '../src/application/payments/payment.service';
import { PackageEntity, PurchaseEntity } from '../src/domain/entities';
import { HotspotStatus, PaymentStatus } from '../src/domain/enums';
import {
  CreatePackageInput,
  PackageRepository,
  PackageWithHotspotOwner,
  UpdatePackageInput
} from '../src/domain/repositories/package.repository';
import {
  ConfirmPurchaseInput,
  CreatePendingPurchaseInput,
  PurchaseRepository
} from '../src/domain/repositories/purchase.repository';
import { AppError } from '../src/shared/errors';

class InMemoryPackageRepository implements PackageRepository {
  private packages = new Map<string, PackageWithHotspotOwner>();

  constructor(seed: PackageWithHotspotOwner[]) {
    seed.forEach((pkg) => this.packages.set(pkg.id, pkg));
  }

  async listActiveByHotspotId(hotspotId: string): Promise<PackageEntity[]> {
    return Array.from(this.packages.values()).filter((pkg) => pkg.hotspotId === hotspotId && pkg.isActive);
  }

  async findById(id: string): Promise<PackageWithHotspotOwner | null> {
    return this.packages.get(id) ?? null;
  }

  async create(input: CreatePackageInput): Promise<PackageEntity> {
    const now = new Date('2026-04-23T00:00:00.000Z');
    const pkg = makePackage({
      id: `package-${this.packages.size + 1}`,
      hotspotId: input.hotspotId,
      name: input.name,
      durationMinutes: input.durationMinutes,
      priceUsd: input.priceUsd ?? null,
      priceNativeToken: input.priceNativeToken,
      maxDevices: input.maxDevices,
      createdAt: now,
      updatedAt: now
    });

    this.packages.set(pkg.id, pkg);
    return pkg;
  }

  async update(id: string, input: UpdatePackageInput): Promise<PackageEntity> {
    const pkg = this.packages.get(id);

    if (!pkg) {
      throw new Error('Package not found');
    }

    const updated = { ...pkg, ...input };
    this.packages.set(id, updated);
    return updated;
  }
}

class InMemoryPurchaseRepository implements PurchaseRepository {
  private purchases = new Map<string, PurchaseEntity>();

  constructor(seed: PurchaseEntity[] = []) {
    seed.forEach((purchase) => this.purchases.set(purchase.id, purchase));
  }

  async createPending(input: CreatePendingPurchaseInput): Promise<PurchaseEntity> {
    const now = new Date('2026-04-23T00:00:00.000Z');
    const purchase: PurchaseEntity = {
      id: `purchase-${this.purchases.size + 1}`,
      userId: input.userId,
      packageId: input.packageId,
      txHash: null,
      paymentStatus: PaymentStatus.PENDING,
      expiresAt: input.expiresAt,
      createdAt: now,
      updatedAt: now
    };

    this.purchases.set(purchase.id, purchase);
    return purchase;
  }

  async findLatestPending(userId: string, packageId: string, now: Date): Promise<PurchaseEntity | null> {
    return (
      Array.from(this.purchases.values())
        .filter(
          (purchase) =>
            purchase.userId === userId &&
            purchase.packageId === packageId &&
            purchase.paymentStatus === PaymentStatus.PENDING &&
            purchase.expiresAt > now
        )
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0] ?? null
    );
  }

  async findByTxHash(txHash: string): Promise<PurchaseEntity | null> {
    return Array.from(this.purchases.values()).find((purchase) => purchase.txHash === txHash) ?? null;
  }

  async updateStatus(id: string, status: PaymentStatus): Promise<PurchaseEntity> {
    const purchase = this.requirePurchase(id);
    const updated = { ...purchase, paymentStatus: status, updatedAt: new Date('2026-04-23T01:00:00.000Z') };
    this.purchases.set(id, updated);
    return updated;
  }

  async confirm(input: ConfirmPurchaseInput): Promise<PurchaseEntity> {
    if (await this.findByTxHash(input.txHash)) {
      throw new AppError('Transaction has already been processed', 'DUPLICATE_TRANSACTION', 409);
    }

    const purchase = this.requirePurchase(input.purchaseId);
    const updated = {
      ...purchase,
      txHash: input.txHash,
      paymentStatus: PaymentStatus.CONFIRMED,
      updatedAt: new Date('2026-04-23T01:00:00.000Z')
    };

    this.purchases.set(input.purchaseId, updated);
    return updated;
  }

  private requirePurchase(id: string) {
    const purchase = this.purchases.get(id);

    if (!purchase) {
      throw new Error('Purchase not found');
    }

    return purchase;
  }
}

class StubPaymentVerifier implements PaymentVerifier {
  confirmed = true;

  async verify() {
    return this.confirmed
      ? { confirmed: true }
      : {
          confirmed: false,
          failureCode: 'TX_FAILED',
          failureMessage: 'Transaction failed'
        };
  }
}

const makePackage = (overrides: Partial<PackageWithHotspotOwner> = {}): PackageWithHotspotOwner => {
  const now = new Date('2026-04-23T00:00:00.000Z');

  return {
    id: 'package-1',
    hotspotId: 'hotspot-1',
    name: '1 Hour',
    durationMinutes: 60,
    priceUsd: '1.50',
    priceNativeToken: '0.05',
    maxDevices: 1,
    isActive: true,
    createdAt: now,
    updatedAt: now,
    hotspot: {
      id: 'hotspot-1',
      ownerId: 'owner-1',
      status: HotspotStatus.ACTIVE
    },
    ...overrides
  };
};

const makePurchase = (overrides: Partial<PurchaseEntity> = {}): PurchaseEntity => {
  const now = new Date('2026-04-23T00:00:00.000Z');

  return {
    id: 'purchase-1',
    userId: 'user-1',
    packageId: 'package-1',
    txHash: null,
    paymentStatus: PaymentStatus.PENDING,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    createdAt: now,
    updatedAt: now,
    ...overrides
  };
};

const txHash = `0x${'a'.repeat(64)}`;

describe('PaymentService', () => {
  let packageRepository: InMemoryPackageRepository;
  let purchaseRepository: InMemoryPurchaseRepository;
  let verifier: StubPaymentVerifier;
  let service: PaymentService;

  beforeEach(() => {
    packageRepository = new InMemoryPackageRepository([makePackage()]);
    purchaseRepository = new InMemoryPurchaseRepository();
    verifier = new StubPaymentVerifier();
    service = new PaymentService(packageRepository, purchaseRepository, verifier);
  });

  it('prepares a pending payment for an active package', async () => {
    const result = await service.prepare({ id: 'user-1' }, { packageId: 'package-1' });

    expect(result).toMatchObject({
      paymentId: 'purchase-1',
      packageId: 'package-1',
      amount: '0.05',
      currency: 'MON',
      chainId: 10143,
      paymentStatus: PaymentStatus.PENDING
    });
    expect(result.contractAddress).toMatch(/^0x[a-fA-F0-9]{40}$/);
    expect(result.expiresAt).toEqual(expect.any(String));
  });

  it('confirms a prepared payment after verifier approval', async () => {
    await service.prepare({ id: 'user-1' }, { packageId: 'package-1' });

    const result = await service.verify({ id: 'user-1' }, { packageId: 'package-1', txHash });

    expect(result).toEqual({
      purchaseId: 'purchase-1',
      paymentStatus: PaymentStatus.CONFIRMED,
      txHash
    });
  });

  it('rejects duplicate transaction hashes', async () => {
    purchaseRepository = new InMemoryPurchaseRepository([
      makePurchase({
        txHash,
        paymentStatus: PaymentStatus.CONFIRMED
      })
    ]);
    service = new PaymentService(packageRepository, purchaseRepository, verifier);

    await expect(service.verify({ id: 'user-1' }, { packageId: 'package-1', txHash })).rejects.toMatchObject<AppError>({
      statusCode: 409,
      code: 'DUPLICATE_TRANSACTION'
    });
  });

  it('rejects inactive packages during prepare', async () => {
    packageRepository = new InMemoryPackageRepository([makePackage({ isActive: false })]);
    service = new PaymentService(packageRepository, purchaseRepository, verifier);

    await expect(service.prepare({ id: 'user-1' }, { packageId: 'package-1' })).rejects.toMatchObject<AppError>({
      statusCode: 409,
      code: 'PACKAGE_INACTIVE'
    });
  });

  it('marks pending purchase failed when verification fails', async () => {
    verifier.confirmed = false;
    await service.prepare({ id: 'user-1' }, { packageId: 'package-1' });

    await expect(service.verify({ id: 'user-1' }, { packageId: 'package-1', txHash })).rejects.toMatchObject<AppError>({
      statusCode: 400,
      code: 'TX_FAILED'
    });
  });

  it('rejects verify when no pending payment exists', async () => {
    await expect(service.verify({ id: 'user-1' }, { packageId: 'package-1', txHash })).rejects.toMatchObject<AppError>({
      statusCode: 404,
      code: 'PAYMENT_NOT_FOUND'
    });
  });
});
