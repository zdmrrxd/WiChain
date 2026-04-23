import { SessionEntity } from '../entities';
import { SessionStatus } from '../enums';

export type CreateSessionInput = {
  userId: string;
  purchaseId: string;
  hotspotId: string;
  startedAt: Date;
  remainingSeconds: number;
};

export interface SessionRepository {
  findActiveByUserId(userId: string): Promise<SessionEntity | null>;
  findCompletedByUserAndPurchase(userId: string, purchaseId: string): Promise<SessionEntity | null>;
  create(input: CreateSessionInput): Promise<SessionEntity>;
  updateStatus(id: string, status: SessionStatus, endedAt: Date | null, remainingSeconds: number): Promise<SessionEntity>;
}
