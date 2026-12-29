import { pino } from 'pino';
import request from 'supertest';
import { createApp, type AppConfig, type AppDependencies } from '../../src/app';
import { AuthService } from '../../src/services/auth.service';
import { ContactService } from '../../src/services/contact.service';
import { ProjectService } from '../../src/services/project.service';
import { fakeHasher, InMemoryStore } from './in-memory';

export const FRONTEND_URL = 'http://localhost:5173';
export const ADMIN = { email: 'admin@example.com', password: 'correct-horse-battery' };

export function createTestApp(overrides: Partial<AppDependencies> = {}, config: Partial<AppConfig> = {}) {
  const store = new InMemoryStore();
  store.addUser(ADMIN.email, ADMIN.password);

  const app = createApp(
    { NODE_ENV: 'test', FRONTEND_URL, TRUST_PROXY: 0, ...config },
    pino({ level: 'silent' }),
    {
      auth: new AuthService(store.userRepository, store.sessionRepository, fakeHasher),
      projects: new ProjectService(store.projectRepository),
      contact: new ContactService(store.contactRepository),
      checkDatabase: async () => {},
      ...overrides,
    },
  );
  return { app, store };
}

/** Renvoie un client connecté, qui conserve le cookie de session. */
export async function loginAsAdmin(app: ReturnType<typeof createApp>) {
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send(ADMIN).expect(200);
  return agent;
}
