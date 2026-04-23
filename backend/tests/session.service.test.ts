import { beforeEach, describe, expect, it } from 'vitest';
import { SessionService } from '../src/application/sessions/session.service';
import { PurchaseEntity, SessionEntity } from '../src/domain/entities';
import { HotspotStatus, PaymentStatus, SessionStatus } from '../src/domain/enums';
import {
  ConfirmPurchaseInput,
  CreatePendingPurchaseInput,
  PurchaseRepository,
  PurchaseWithAccessDetails
} from '../src/domain/repositories/purchase.repository';
import { CreateSessionInput, SessionRepository } from '../src/domain/repositories/session.repository';
import { AppError } from '../src/shared/errors';

class InMemoryPurchaseRepository implements PurchaseRepository {
  private purchases = new Map<string, PurchaseWithAccessDetails>();

  constructor(seed: PurchaseWithAccessDetails[]) {
    seed.forEach((purchase) => this.purchases.set(purchase.id, purchase));
  }

  async createPending(input: CreatePendingPurchaseInput): Promise<PurchaseEntity> {
    const purchase = makePurchase({
      id: `purchase-${this.purchases.size + 1}`,
      userId: input.userId,
      packageId: input.packageId,
      paymentStatus: PaymentStatus.PENDING,
      expiresAt: input.expiresAt
    });

    this.purchases.set(purchase.id, purchase);
    return purchase;
  }

  async findByIdWithAccessDetails(id: string): Promise<PurchaseWithAccessDetails | null> {
    return this.purchases.get(id) ?? null;
  }

  async findLatestPending(userId: string, packageId: string, now: Date): Promise<PurchaseEntity | null> {
    return (
      Array.from(this.purchases.values()).find(
        (purchase) =>
          purchase.userId === userId &&
          purchase.packageId === packageId &&
          purchase.paymentStatus === PaymentStatus.PENDING &&
          purchase.expiresAt > now
      ) ?? null
    );
  }

  async findByTxHash(txHash: string): Promise<PurchaseEntity | null> {
    return Array.from(this.purchases.values()).find((purchase) => purchase.txHash === txHash) ?? null;
  }

  async updateStatus(id: string, status: PaymentStatus): Promise<PurchaseEntity> {
    const purchase = this.requirePurchase(id);
    const updated = { ...purchase, paymentStatus: status };
    this.purchases.set(id, updated);
    return updated;
  }

  async confirm(input: ConfirmPurchaseInput): Promise<PurchaseEntity> {
    const purchase = this.requirePurchase(input.purchaseId);
    const updated = {
      ...purchase,
      txHash: input.txHash,
      paymentStatus: PaymentStatus.CONFIRMED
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

class InMemorySessionRepository implements SessionRepository {
  private sessions = new Map<string, SessionEntity>();

  constructor(seed: SessionEntity[] = []) {
    seed.forEach((session) => this.sessions.set(session.id, session));
  }

  async findActiveByUserId(userId: string): Promise<SessionEntity | null> {
    return (
      Array.from(this.sessions.values()).find(
        (session) => session.userId === userId && session.status === SessionStatus.ACTIVE
      ) ?? null
    );
  }

  async findCompletedByUserAndPurchase(userId: string, purchaseId: string): Promise<SessionEntity | null> {
    return (
      Array.from(this.sessions.values()).find(
        (session) =>
          session.userId === userId &&
          session.purchaseId === purchaseId &&
          (session.status === SessionStatus.ENDED || session.status === SessionStatus.EXPIRED)
      ) ?? null
    );
  }

  async create(input: CreateSessionInput): Promise<SessionEntity> {
    const now = new Date('2026-04-23T00:00:00.000Z');
    const session: SessionEntity = {
      id: `session-${this.sessions.size + 1}`,
      userId: input.userId,
      purchaseId: input.purchaseId,
      hotspotId: input.hotspotId,
      startedAt: input.startedAt,
      endedAt: null,
      remainingSeconds: input.remainingSeconds,
      status: SessionStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    };

    this.sessions.set(session.id, session);
    return session;
  }

  async updateStatus(
    id: string,
    status: SessionStatus,
    endedAt: Date | null,
    remainingSeconds: number
  ): Promise<SessionEntity> {
    const session = this.sessions.get(id);

    if (!session) {
      throw new Error('Session not found');
    }

    const updated = {
      ...session,
      status,
      endedAt,
      remainingSeconds,
      updatedAt: new Date('2026-04-23T01:00:00.000Z')
    };
    this.sessions.set(id, updated);
    return updated;
  }
}

const makePurchase = (overrides: Partial<PurchaseWithAccessDetails> = {}): PurchaseWithAccessDetails => {
  const now = new Date('2026-04-23T00:00:00.000Z');

  return {
    id: 'purchase-1',
    userId: 'user-1',
    packageId: 'package-1',
    txHash: `0x${'a'.repeat(64)}`,
    paymentStatus: PaymentStatus.CONFIRMED,
    expiresAt: new Date('2026-04-23T01:00:00.000Z'),
    createdAt: now,
    updatedAt: now,
    package: {
      id: 'package-1',
      durationMinutes: 60,
      isActive: true,
      hotspotId: 'hotspot-1',
      hotspot: {
        id: 'hotspot-1',
        ownerId: 'owner-1',
        status: HotspotStatus.ACTIVE,
        isOnline: true
      }
    },
    ...overrides
  };
};

const makeSession = (overrides: Partial<SessionEntity> = {}): SessionEntity => {
  const now = new Date('2026-04-23T00:00:00.000Z');

  return {
    id: 'session-1',
    userId: 'user-1',
    purchaseId: 'purchase-1',
    hotspotId: 'hotspot-1',
    startedAt: now,
    endedAt: null,
    remainingSeconds: 3600,
    status: SessionStatus.ACTIVE,
    createdAt: now,
    updatedAt: now,
    ...overrides
  };
};

describe('SessionService', () => {
  let purchaseRepository: InMemoryPurchaseRepository;
  let sessionRepository: InMemorySessionRepository;
  let service: SessionService;

  beforeEach(() => {
    purchaseRepository = new InMemoryPurchaseRepository([makePurchase()]);
    sessionRepository = new InMemorySessionRepository();
    service = new SessionService(sessionRepository, purchaseRepository);
  });

  it('starts a session from a confirmed purchase', async () => {
    const result = await service.start({ id: 'user-1' }, { purchaseId: 'purchase-1' });

    expect(result).toMatchObject({
      id: 'session-1',
      userId: 'user-1',
      purchaseId: 'purchase-1',
      hotspotId: 'hotspot-1',
      status: SessionStatus.ACTIVE,
      remainingSeconds: 3600
    });
    expect(result.startedAt).toEqual(expect.any(String));
    expect(result.endsAt).toEqual(expect.any(String));
  });

  it('rejects unconfirmed purchases', async () => {
    purchaseRepository = new InMemoryPurchaseRepository([
      makePurchase({
        paymentStatus: PaymentStatus.PENDING
      })
    ]);
    service = new SessionService(sessionRepository, purchaseRepository);

    await expect(service.start({ id: 'user-1' }, { purchaseId: 'purchase-1' })).rejects.toMatchObject<AppError>({
      statusCode: 409,
      code: 'PAYMENT_NOT_CONFIRMED'
    });
  });

  it('rejects starting when the hotspot is offline', async () => {
    purchaseRepository = new InMemoryPurchaseRepository([
      makePurchase({
        package: {
          id: 'package-1',
          durationMinutes: 60,
          isActive: true,
          hotspotId: 'hotspot-1',
          hotspot: {
            id: 'hotspot-1',
            ownerId: 'owner-1',
            status: HotspotStatus.ACTIVE,
            isOnline: false
          }
        }
      })
    ]);
    service = new SessionService(sessionRepository, purchaseRepository);

    await expect(service.start({ id: 'user-1' }, { purchaseId: 'purchase-1' })).rejects.toMatchObject<AppError>({
      statusCode: 409,
      code: 'HOTSPOT_UNAVAILABLE'
    });
  });

  it('rejects starting a second active session', async () => {
    sessionRepository = new InMemorySessionRepository([
      makeSession({
        startedAt: new Date(Date.now() - 30 * 1000)
      })
    ]);
    service = new SessionService(sessionRepository, purchaseRepository);

    await expect(service.start({ id: 'user-1' }, { purchaseId: 'purchase-1' })).rejects.toMatchObject<AppError>({
      statusCode: 409,
      code: 'ACTIVE_SESSION_EXISTS'
    });
  });

  it('ends the current active session', async () => {
    sessionRepository = new InMemorySessionRepository([makeSession()]);
    service = new SessionService(sessionRepository, purchaseRepository);

    const result = await service.end({ id: 'user-1' });

    expect(result).toMatchObject({
      id: 'session-1',
      status: SessionStatus.ENDED,
      remainingSeconds: 0
    });
    expect(result.endedAt).toEqual(expect.any(String));
  });

  it('returns the active session with recalculated remaining time', async () => {
    sessionRepository = new InMemorySessionRepository([
      makeSession({
        startedAt: new Date(Date.now() - 30 * 1000),
        remainingSeconds: 3600
      })
    ]);
    service = new SessionService(sessionRepository, purchaseRepository);

    const result = await service.getActive({ id: 'user-1' });

    expect(result?.remainingSeconds).toBeGreaterThan(3500);
    expect(result?.remainingSeconds).toBeLessThanOrEqual(3570);
  });

  it('auto-expires stale active sessions', async () => {
    sessionRepository = new InMemorySessionRepository([
      makeSession({
        startedAt: new Date(Date.now() - 3601 * 1000),
        remainingSeconds: 3600
      })
    ]);
    service = new SessionService(sessionRepository, purchaseRepository);

    const result = await service.getActive({ id: 'user-1' });

    expect(result).toBeNull();
    expect(await sessionRepository.findActiveByUserId('user-1')).toBeNull();
  });
});
