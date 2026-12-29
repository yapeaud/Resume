import { randomUUID } from 'node:crypto';
import { pino } from 'pino';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import type { PrismaClient } from '../../generated/prisma/client';
import { createApp } from '../../src/app';
import { createPrismaClient } from '../../src/config/prisma';
import { createDependencies } from '../../src/container';
import { argon2Hasher } from '../../src/services/password-hasher';
import { ADMIN, FRONTEND_URL, loginAsAdmin } from '../support/test-app';

const project = { title: 'Projet', summary: 'Résumé' };

describe('API avec PostgreSQL', () => {
  let prisma: PrismaClient;
  let app: ReturnType<typeof createApp>;

  beforeAll(() => {
    prisma = createPrismaClient(inject('databaseUrl'));
  });

  afterAll(() => prisma.$disconnect());

  beforeEach(async () => {
    await prisma.$transaction([
      prisma.user.deleteMany(),
      prisma.project.deleteMany(),
      prisma.contactMessage.deleteMany(),
    ]);
    await prisma.user.create({
      data: { email: ADMIN.email, passwordHash: await argon2Hasher.hash(ADMIN.password) },
    });
    app = createApp(
      { NODE_ENV: 'test', FRONTEND_URL, TRUST_PROXY: 0 },
      pino({ level: 'silent' }),
      createDependencies(prisma),
    );
  });

  it('se connecte à la base', async () => {
    await request(app).get('/api/health/ready').expect(200);
  });

  it('gère la session de la connexion au changement de mot de passe', async () => {
    const current = await loginAsAdmin(app);
    const other = await loginAsAdmin(app);
    await current
      .put('/api/auth/password')
      .send({ currentPassword: ADMIN.password, newPassword: 'un-nouveau-mot-de-passe' })
      .expect(204);
    await current.get('/api/auth/me').expect(200);
    await other.get('/api/auth/me').expect(401);
    await current.post('/api/auth/logout').expect(204);
    expect(await prisma.session.count()).toBe(0);
  });

  it('traduit les erreurs Prisma en 409 et 404', async () => {
    const admin = await loginAsAdmin(app);
    await admin.post('/api/admin/projects').send(project).expect(201);
    const other = await admin.post('/api/admin/projects').send({ ...project, title: 'Autre' }).expect(201);

    await admin.post('/api/admin/projects').send(project).expect(409);
    await admin.patch(`/api/admin/projects/${other.body.data.id}`).send({ slug: 'projet' }).expect(409);
    await admin.patch(`/api/admin/messages/${randomUUID()}`).send({ status: 'READ' }).expect(404);
    await admin.delete(`/api/admin/projects/${randomUUID()}`).expect(404);
  });

  it('trie par position et ne montre que les projets publiés', async () => {
    const admin = await loginAsAdmin(app);
    const create = (title: string, position: number, status: string) =>
      admin.post('/api/admin/projects').send({ ...project, title, position, status }).expect(201);
    await create('Second', 2, 'PUBLISHED');
    await create('Premier', 1, 'PUBLISHED');
    await create('Brouillon', 0, 'DRAFT');

    const response = await request(app).get('/api/projects').expect(200);
    expect(response.body.data.map((item: { slug: string }) => item.slug)).toEqual(['premier', 'second']);
    expect(response.body.meta.total).toBe(2);
  });

  it('enregistre et traite un message de contact', async () => {
    await request(app)
      .post('/api/contact')
      .send({ name: 'Alex', email: 'alex@example.com', subject: 'Bonjour', body: 'Un message assez long.' })
      .expect(201);
    const admin = await loginAsAdmin(app);
    const { body } = await admin.get('/api/admin/messages?status=UNREAD').expect(200);
    await admin.patch(`/api/admin/messages/${body.data[0].id}`).send({ status: 'ARCHIVED' }).expect(200);
    expect(await prisma.contactMessage.count({ where: { status: 'ARCHIVED' } })).toBe(1);
  });
});
