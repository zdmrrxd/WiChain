import { HotspotStatus, PaymentStatus, SessionStatus } from '../../domain/enums';
import { PurchaseRepository } from '../../domain/repositories/purchase.repository';
import { SessionRepository } from '../../domain/repositories/session.repository';
import { AppError } from '../../shared/errors';
import { EndSessionDto, SessionActor, StartSessionDto } from './session.dto';
import { toSessionDto } from './session.mapper';

const isHotspotAvailable = (status: HotspotStatus, isOnline: boolean) => status === HotspotStatus.ACTIVE && isOnline;

export class SessionService {
  constructor(
    private readonly sessionRepository: SessionRepository,
    private readonly purchaseRepository: PurchaseRepository
  ) {}

  async start(actor: SessionActor, input: StartSessionDto) {
    const activeSession = await this.getActiveSessionOrExpire(actor.id);

    if (activeSession) {
      throw new AppError('A user can only have one active session at a time', 'ACTIVE_SESSION_EXISTS', 409);
    }

    const purchase = await this.purchaseRepository.findByIdWithAccessDetails(input.purchaseId);

    if (!purchase || purchase.userId !== actor.id) {
      throw new AppError('Resource not found', 'PURCHASE_NOT_FOUND', 404);
    }

    if (purchase.paymentStatus !== PaymentStatus.CONFIRMED) {
      throw new AppError('Payment must be confirmed before session start', 'PAYMENT_NOT_CONFIRMED', 409);
    }

    if (!purchase.package.isActive) {
      throw new AppError('Package is inactive', 'PACKAGE_INACTIVE', 409);
    }

    if (!isHotspotAvailable(purchase.package.hotspot.status, purchase.package.hotspot.isOnline)) {
      throw new AppError('Hotspot is not available for new sessions', 'HOTSPOT_UNAVAILABLE', 409);
    }

    const startedAt = new Date();
    const session = await this.sessionRepository.create({
      userId: actor.id,
      purchaseId: purchase.id,
      hotspotId: purchase.package.hotspotId,
      startedAt,
      remainingSeconds: purchase.package.durationMinutes * 60
    });

    return toSessionDto(session);
  }

  async end(actor: SessionActor, input: EndSessionDto = {}) {
    const activeSession = await this.sessionRepository.findActiveByUserId(actor.id);

    if (!activeSession || (input.sessionId && activeSession.id !== input.sessionId)) {
      throw new AppError('Resource not found', 'ACTIVE_SESSION_NOT_FOUND', 404);
    }

    const ended = await this.sessionRepository.updateStatus(activeSession.id, SessionStatus.ENDED, new Date(), 0);

    return {
      id: ended.id,
      status: SessionStatus.ENDED,
      endedAt: ended.endedAt?.toISOString() ?? new Date().toISOString(),
      remainingSeconds: 0 as const
    };
  }

  async getActive(actor: SessionActor) {
    const activeSession = await this.getActiveSessionOrExpire(actor.id);
    return activeSession ? toSessionDto(activeSession) : null;
  }

  private async getActiveSessionOrExpire(userId: string) {
    const activeSession = await this.sessionRepository.findActiveByUserId(userId);

    if (!activeSession) {
      return null;
    }

    const remainingSeconds = this.calculateRemainingSeconds(activeSession.startedAt, activeSession.remainingSeconds);

    if (remainingSeconds <= 0) {
      await this.sessionRepository.updateStatus(activeSession.id, SessionStatus.EXPIRED, new Date(), 0);
      return null;
    }

    return {
      ...activeSession,
      remainingSeconds
    };
  }

  private calculateRemainingSeconds(startedAt: Date | null, originalRemainingSeconds: number) {
    if (!startedAt) {
      return originalRemainingSeconds;
    }

    const elapsedSeconds = Math.floor((Date.now() - startedAt.getTime()) / 1000);
    return Math.max(originalRemainingSeconds - elapsedSeconds, 0);
  }
}
