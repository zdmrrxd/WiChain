import { Session as PrismaSession } from '@prisma/client';
import { SessionEntity } from '../../domain/entities';
import { SessionStatus } from '../../domain/enums';
import { CreateSessionInput, SessionRepository } from '../../domain/repositories/session.repository';
import { prisma } from '../database/prisma';

export class PrismaSessionRepository implements SessionRepository {
  async findActiveByUserId(userId: string): Promise<SessionEntity | null> {
    const session = await prisma.session.findFirst({
      where: {
        userId,
        status: SessionStatus.ACTIVE
      },
      orderBy: {
        startedAt: 'desc'
      }
    });

    return session ? this.toEntity(session) : null;
  }

  async findCompletedByUserAndPurchase(userId: string, purchaseId: string): Promise<SessionEntity | null> {
    const session = await prisma.session.findFirst({
      where: {
        userId,
        purchaseId,
        status: {
          in: [SessionStatus.ENDED, SessionStatus.EXPIRED]
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });

    return session ? this.toEntity(session) : null;
  }

  async create(input: CreateSessionInput): Promise<SessionEntity> {
    const session = await prisma.session.create({
      data: {
        userId: input.userId,
        purchaseId: input.purchaseId,
        hotspotId: input.hotspotId,
        startedAt: input.startedAt,
        remainingSeconds: input.remainingSeconds,
        status: SessionStatus.ACTIVE
      }
    });

    return this.toEntity(session);
  }

  async updateStatus(
    id: string,
    status: SessionStatus,
    endedAt: Date | null,
    remainingSeconds: number
  ): Promise<SessionEntity> {
    const session = await prisma.session.update({
      where: { id },
      data: {
        status,
        endedAt,
        remainingSeconds
      }
    });

    return this.toEntity(session);
  }

  private toEntity(session: PrismaSession): SessionEntity {
    return {
      id: session.id,
      userId: session.userId,
      purchaseId: session.purchaseId,
      hotspotId: session.hotspotId,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      remainingSeconds: session.remainingSeconds,
      status: session.status as SessionStatus,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt
    };
  }
}
