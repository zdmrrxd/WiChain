import { SessionEntity } from '../../domain/entities';
import { SessionDto } from './session.dto';

export const calculateEndsAt = (session: SessionEntity) => {
  if (!session.startedAt) {
    return null;
  }

  return new Date(session.startedAt.getTime() + session.remainingSeconds * 1000);
};

export const toSessionDto = (session: SessionEntity): SessionDto => {
  const endsAt = calculateEndsAt(session);

  return {
    id: session.id,
    userId: session.userId,
    purchaseId: session.purchaseId,
    hotspotId: session.hotspotId,
    status: session.status,
    startedAt: session.startedAt?.toISOString() ?? null,
    endsAt: endsAt?.toISOString() ?? null,
    remainingSeconds: session.remainingSeconds
  };
};
