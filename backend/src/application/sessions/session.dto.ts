import { SessionStatus } from '../../domain/enums';

export type SessionActor = {
  id: string;
};

export type StartSessionDto = {
  purchaseId: string;
};

export type EndSessionDto = {
  sessionId?: string;
};

export type SessionDto = {
  id: string;
  userId: string;
  purchaseId: string;
  hotspotId: string;
  status: SessionStatus;
  startedAt: string | null;
  endsAt: string | null;
  remainingSeconds: number;
};

export type EndedSessionDto = {
  id: string;
  status: SessionStatus.ENDED;
  endedAt: string;
  remainingSeconds: 0;
};
