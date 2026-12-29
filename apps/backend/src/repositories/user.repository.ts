import type { PrismaClient, User } from '../../generated/prisma/client';

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  /** Change le mot de passe et ferme toutes les autres sessions, de façon atomique. */
  updatePassword(id: string, passwordHash: string, keepSessionId: string): Promise<void>;
}

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async updatePassword(id: string, passwordHash: string, keepSessionId: string) {
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id }, data: { passwordHash } }),
      this.prisma.session.deleteMany({ where: { userId: id, id: { not: keepSessionId } } }),
    ]);
  }
}
