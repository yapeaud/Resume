import type { PrismaClient, Session, User } from '../../generated/prisma/client';

export type NewSession = Pick<Session, 'tokenHash' | 'userId' | 'expiresAt'>;

export interface SessionRepository {
  create(session: NewSession): Promise<void>;
  findByTokenHash(tokenHash: string): Promise<(Session & { user: User }) | null>;
  deleteByTokenHash(tokenHash: string): Promise<void>;
  deleteExpired(now: Date): Promise<void>;
}

export class PrismaSessionRepository implements SessionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(session: NewSession) {
    await this.prisma.session.create({ data: session });
  }

  findByTokenHash(tokenHash: string) {
    return this.prisma.session.findUnique({ where: { tokenHash }, include: { user: true } });
  }

  async deleteByTokenHash(tokenHash: string) {
    await this.prisma.session.deleteMany({ where: { tokenHash } });
  }

  async deleteExpired(now: Date) {
    await this.prisma.session.deleteMany({ where: { expiresAt: { lte: now } } });
  }
}
