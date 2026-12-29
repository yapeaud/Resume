import type { PrismaClient } from '../generated/prisma/client';
import type { AppDependencies } from './app';
import { PrismaContactRepository } from './repositories/contact.repository';
import { PrismaProjectRepository } from './repositories/project.repository';
import { PrismaSessionRepository } from './repositories/session.repository';
import { PrismaUserRepository } from './repositories/user.repository';
import { AuthService } from './services/auth.service';
import { ContactService } from './services/contact.service';
import { argon2Hasher } from './services/password-hasher';
import { ProjectService } from './services/project.service';

/** Seul endroit où les services sont reliés à leurs implémentations concrètes. */
export function createDependencies(prisma: PrismaClient): AppDependencies {
  return {
    auth: new AuthService(
      new PrismaUserRepository(prisma),
      new PrismaSessionRepository(prisma),
      argon2Hasher,
    ),
    projects: new ProjectService(new PrismaProjectRepository(prisma)),
    contact: new ContactService(new PrismaContactRepository(prisma)),
    checkDatabase: async () => {
      await prisma.$queryRaw`SELECT 1`;
    },
  };
}
