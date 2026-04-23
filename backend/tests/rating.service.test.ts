import { beforeEach, describe, expect, it } from 'vitest';
import { RatingService } from '../src/application/ratings/rating.service';
import { PurchaseEntity, RatingEntity, SessionEntity } from '../src/domain/entities';
import { HotspotStatus, PaymentStatus, SessionStatus } from '../src/domain/enums';
import {
  ConfirmPurchaseInput,
  CreatePendingPurchaseInput,
  PurchaseRepository,
  PurchaseWithAccessDetails
} from '../src/domain/repositories/purchase.repository';
import {
  CreateRatingInput,
  RatingListQuery,
  RatingRepository
} from '../src/domain/repositories/rating.repository';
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
    const updated = { ...purchase, txHash: input.txHash, paymentStatus: PaymentStatus.CONFIRMED };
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

  constructor(seed: SessionEntity[]) {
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
    const session = makeSession({
      id: `session-${this.sessions.size + 1}`,
      userId: input.userId,
      purchaseId: input.purchaseId,
      hotspotId: input.hotspotId,
      startedAt: input.startedAt,
      remainingSeconds: input.remainingSeconds,
      status: SessionStatus.ACTIVE
    });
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

    const updated = { ...session, status, endedAt, remainingSeconds };
    this.sessions.set(id, updated);
    return updated;
  }
}

class InMemoryRatingRepository implements RatingRepository {
  private ratings = new Map<string, RatingEntity>();

  constructor(seed: RatingEntity[] = []) {
    seed.forEach((rating) => this.ratings.set(rating.id, rating));
  }

  async create(input: CreateRatingInput): Promise<RatingEntity> {
    const existingRating = await this.findByUserAndPurchase(input.userId, input.purchaseId);

    if (existingRating) {
      throw new AppError('Purchase has already been rated', 'RATING_ALREADY_EXISTS', 409);
    }

    const rating: RatingEntity = {
      id: `rating-${this.ratings.size + 1}`,
      userId: input.userId,
      hotspotId: input.hotspotId,
      purchaseId: input.purchaseId,
      score: input.score,
      comment: input.comment ?? null,
      createdAt: new Date('2026-04-23T00:00:00.000Z')
    };
    this.ratings.set(rating.id, rating);
    return rating;
  }

  async findByUserAndPurchase(userId: string, purchaseId: string): Promise<RatingEntity | null> {
    return (
      Array.from(this.ratings.values()).find(
        (rating) => rating.userId === userId && rating.purchaseId === purchaseId
      ) ?? null
    );
  }

  async listByHotspot(query: RatingListQuery) {
    const items = Array.from(this.ratings.values()).filter((rating) => rating.hotspotId === query.hotspotId);
    const start = (query.page - 1) * query.limit;

    return {
      items: items.slice(start, start + query.limit),
      totalItems: items.length
    };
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
    endedAt: now,
    remainingSeconds: 0,
    status: SessionStatus.ENDED,
    createdAt: now,
    updatedAt: now,
    ...overrides
  };
};

const makeRating = (overrides: Partial<RatingEntity> = {}): RatingEntity => ({
  id: 'rating-1',
  userId: 'user-1',
  hotspotId: 'hotspot-1',
  purchaseId: 'purchase-1',
  score: 5,
  comment: 'Great connection',
  createdAt: new Date('2026-04-23T00:00:00.000Z'),
  ...overrides
});

describe('RatingService', () => {
  let purchaseRepository: InMemoryPurchaseRepository;
  let sessionRepository: InMemorySessionRepository;
  let ratingRepository: InMemoryRatingRepository;
  let service: RatingService;

  beforeEach(() => {
    purchaseRepository = new InMemoryPurchaseRepository([makePurchase()]);
    sessionRepository = new InMemorySessionRepository([makeSession()]);
    ratingRepository = new InMemoryRatingRepository();
    service = new RatingService(ratingRepository, purchaseRepository, sessionRepository);
  });

  it('creates a rating for a completed purchased session', async () => {
    const result = await service.create(
      { id: 'user-1' },
      {
        hotspotId: 'hotspot-1',
        purchaseId: 'purchase-1',
        score: 5,
        comment: 'Great connection'
      }
    );

    expect(result).toEqual({
      id: 'rating-1',
      hotspotId: 'hotspot-1',
      purchaseId: 'purchase-1',
      score: 5,
      comment: 'Great connection',
      createdAt: '2026-04-23T00:00:00.000Z'
    });
  });

  it('rejects rating without a completed session', async () => {
    sessionRepository = new InMemorySessionRepository([
      makeSession({
        status: SessionStatus.ACTIVE,
        endedAt: null
      })
    ]);
    service = new RatingService(ratingRepository, purchaseRepository, sessionRepository);

    await expect(
      service.create({ id: 'user-1' }, { hotspotId: 'hotspot-1', purchaseId: 'purchase-1', score: 5 })
    ).rejects.toMatchObject<AppError>({
      statusCode: 409,
      code: 'SESSION_NOT_COMPLETED'
    });
  });

  it('rejects duplicate ratings for the same purchase', async () => {
    ratingRepository = new InMemoryRatingRepository([makeRating()]);
    service = new RatingService(ratingRepository, purchaseRepository, sessionRepository);

    await expect(
      service.create({ id: 'user-1' }, { hotspotId: 'hotspot-1', purchaseId: 'purchase-1', score: 4 })
    ).rejects.toMatchObject<AppError>({
      statusCode: 409,
      code: 'RATING_ALREADY_EXISTS'
    });
  });

  it('rejects owner self-rating', async () => {
    purchaseRepository = new InMemoryPurchaseRepository([
      makePurchase({
        userId: 'owner-1'
      })
    ]);
    sessionRepository = new InMemorySessionRepository([
      makeSession({
        userId: 'owner-1'
      })
    ]);
    service = new RatingService(ratingRepository, purchaseRepository, sessionRepository);

    await expect(
      service.create({ id: 'owner-1' }, { hotspotId: 'hotspot-1', purchaseId: 'purchase-1', score: 5 })
    ).rejects.toMatchObject<AppError>({
      statusCode: 403,
      code: 'SELF_RATING_NOT_ALLOWED'
    });
  });

  it('rejects purchase and hotspot mismatches', async () => {
    await expect(
      service.create({ id: 'user-1' }, { hotspotId: 'hotspot-2', purchaseId: 'purchase-1', score: 5 })
    ).rejects.toMatchObject<AppError>({
      statusCode: 400,
      code: 'PURCHASE_HOTSPOT_MISMATCH'
    });
  });

  it('lists ratings by hotspot with pagination', async () => {
    ratingRepository = new InMemoryRatingRepository([
      makeRating(),
      makeRating({
        id: 'rating-2',
        userId: 'user-2',
        purchaseId: 'purchase-2',
        score: 4,
        comment: null
      }),
      makeRating({
        id: 'rating-3',
        hotspotId: 'hotspot-2'
      })
    ]);
    service = new RatingService(ratingRepository, purchaseRepository, sessionRepository);

    const result = await service.list({ hotspotId: 'hotspot-1', page: 1, limit: 1 });

    expect(result).toEqual({
      items: [
        {
          id: 'rating-1',
          userId: 'user-1',
          score: 5,
          comment: 'Great connection',
          createdAt: '2026-04-23T00:00:00.000Z'
        }
      ],
      pagination: {
        page: 1,
        limit: 1,
        totalItems: 2,
        totalPages: 2
      }
    });
  });
});
