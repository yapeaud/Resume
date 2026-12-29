import type { Pagination } from '@portfolio/shared';
import { randomUUID } from 'node:crypto';
import type { ContactMessage, Project, Session, User } from '../../generated/prisma/client';
import { ConflictError } from '../../src/errors/app-error';
import type { ContactRepository } from '../../src/repositories/contact.repository';
import type { ProjectRepository } from '../../src/repositories/project.repository';
import type { SessionRepository } from '../../src/repositories/session.repository';
import type { UserRepository } from '../../src/repositories/user.repository';
import type { PasswordHasher } from '../../src/services/password-hasher';
import type { Page } from '../../src/repositories/page';

/** Hachage factice : argon2 est volontairement lent et testé en intégration. */
export const fakeHasher: PasswordHasher = {
  hash: async (password) => `hash:${password}`,
  verify: async (hash, password) => hash === `hash:${password}`,
};

function paginate<T>(items: T[], { page, pageSize }: Pagination): Page<T> {
  return { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length };
}

function remove<T>(items: T[], matches: (item: T) => boolean): boolean {
  const kept = items.filter((item) => !matches(item));
  const removed = kept.length < items.length;
  items.splice(0, items.length, ...kept);
  return removed;
}

export class InMemoryStore {
  readonly users: User[] = [];
  readonly sessions: Session[] = [];
  readonly projects: Project[] = [];
  readonly messages: ContactMessage[] = [];

  addUser(email: string, password: string): User {
    const now = new Date();
    const user = { id: randomUUID(), email, passwordHash: `hash:${password}`, createdAt: now, updatedAt: now };
    this.users.push(user);
    return user;
  }

  readonly userRepository: UserRepository = {
    findByEmail: async (email) => this.users.find((user) => user.email === email) ?? null,
    findById: async (id) => this.users.find((user) => user.id === id) ?? null,
    updatePassword: async (id, passwordHash, keepSessionId) => {
      const user = this.users.find((candidate) => candidate.id === id);
      if (user) user.passwordHash = passwordHash;
      remove(this.sessions, (session) => session.userId === id && session.id !== keepSessionId);
    },
  };

  readonly sessionRepository: SessionRepository = {
    create: async (session) => {
      this.sessions.push({ ...session, id: randomUUID(), createdAt: new Date() });
    },
    findByTokenHash: async (tokenHash) => {
      const session = this.sessions.find((candidate) => candidate.tokenHash === tokenHash);
      const user = this.users.find((candidate) => candidate.id === session?.userId);
      return session && user ? { ...session, user } : null;
    },
    deleteByTokenHash: async (tokenHash) => {
      remove(this.sessions, (session) => session.tokenHash === tokenHash);
    },
    deleteExpired: async (now) => {
      remove(this.sessions, (session) => session.expiresAt <= now);
    },
  };

  private assertSlugIsFree(slug: string | undefined, ownId?: string) {
    if (this.projects.some((project) => project.slug === slug && project.id !== ownId)) {
      throw new ConflictError('Ce slug est déjà utilisé');
    }
  }

  readonly projectRepository: ProjectRepository = {
    findPage: async ({ status, featured }, pagination) =>
      paginate(
        this.projects.filter(
          (project) =>
            (status === undefined || project.status === status) &&
            (featured === undefined || project.featured === featured),
        ),
        pagination,
      ),
    findById: async (id) => this.projects.find((project) => project.id === id) ?? null,
    findBySlug: async (slug) => this.projects.find((project) => project.slug === slug) ?? null,
    create: async (input) => {
      this.assertSlugIsFree(input.slug);
      const now = new Date();
      const project: Project = {
        status: 'DRAFT',
        featured: false,
        position: 0,
        repoUrl: null,
        demoUrl: null,
        publishedAt: null,
        ...input,
        id: randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      this.projects.push(project);
      return project;
    },
    update: async (id, changes) => {
      const project = this.projects.find((candidate) => candidate.id === id);
      if (!project) return null;
      this.assertSlugIsFree(changes.slug, id);
      return Object.assign(project, changes);
    },
    delete: async (id) => remove(this.projects, (project) => project.id === id),
  };

  readonly contactRepository: ContactRepository = {
    create: async (message) => {
      this.messages.push({ ...message, id: randomUUID(), status: 'UNREAD', createdAt: new Date() });
    },
    findPage: async ({ status }, pagination) =>
      paginate(this.messages.filter((message) => !status || message.status === status), pagination),
    updateStatus: async (id, status) => {
      const message = this.messages.find((candidate) => candidate.id === id);
      return message ? Object.assign(message, { status }) : null;
    },
    delete: async (id) => remove(this.messages, (message) => message.id === id),
  };
}
