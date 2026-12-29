import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { ADMIN, createTestApp, FRONTEND_URL, loginAsAdmin } from '../support/test-app';

const ID = '3f2b8a52-7d0e-4c55-9d1c-0a8f6d1f2b11';

describe('accès administrateur', () => {
  it.each([
    ['get', '/admin/projects'],
    ['post', '/admin/projects'],
    ['get', `/admin/projects/${ID}`],
    ['patch', `/admin/projects/${ID}`],
    ['delete', `/admin/projects/${ID}`],
    ['get', '/admin/messages'],
    ['patch', `/admin/messages/${ID}`],
    ['delete', `/admin/messages/${ID}`],
    ['get', '/auth/me'],
    ['put', '/auth/password'],
  ] as const)('%s %s exige une session', async (method, path) => {
    const response = await request(createTestApp().app)[method](`/api${path}`);
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('refuse un jeton inventé', async () => {
    await request(createTestApp().app).get('/api/auth/me').set('Cookie', 'sid=invente').expect(401);
  });
});

describe('session', () => {
  it('pose un cookie protégé et ne renvoie pas le mot de passe', async () => {
    const { app } = createTestApp({}, { NODE_ENV: 'production' });
    const response = await request(app).post('/api/auth/login').send(ADMIN).expect(200);
    const cookie = response.headers['set-cookie']?.[0];
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Secure/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(Object.keys(response.body.data).sort()).toEqual(['email', 'id']);
  });

  it('répond de la même façon à un email inconnu et à un mauvais mot de passe', async () => {
    const { app } = createTestApp();
    const attempt = (body: object) => request(app).post('/api/auth/login').send(body).expect(401);
    const unknown = await attempt({ ...ADMIN, email: 'inconnu@example.com' });
    const wrong = await attempt({ ...ADMIN, password: 'mauvais' });
    expect(unknown.body).toEqual(wrong.body);
  });

  it('invalide la session côté serveur à la déconnexion', async () => {
    const { app, store } = createTestApp();
    const agent = await loginAsAdmin(app);
    await agent.get('/api/auth/me').expect(200);
    await agent.post('/api/auth/logout').expect(204);
    expect(store.sessions).toHaveLength(0);
    await agent.get('/api/auth/me').expect(401);
  });

  it('ferme les autres sessions quand le mot de passe change', async () => {
    const { app } = createTestApp();
    const current = await loginAsAdmin(app);
    const other = await loginAsAdmin(app);
    const newPassword = 'un-nouveau-mot-de-passe';

    await current
      .put('/api/auth/password')
      .send({ currentPassword: 'faux', newPassword })
      .expect(400);
    await current
      .put('/api/auth/password')
      .send({ currentPassword: ADMIN.password, newPassword })
      .expect(204);

    await current.get('/api/auth/me').expect(200);
    await other.get('/api/auth/me').expect(401);
    await request(app).post('/api/auth/login').send(ADMIN).expect(401);
    await request(app).post('/api/auth/login').send({ ...ADMIN, password: newPassword }).expect(200);
  });

  it('bloque la force brute après 10 échecs', async () => {
    const { app } = createTestApp();
    for (let i = 0; i < 10; i++) {
      await request(app).post('/api/auth/login').send({ ...ADMIN, password: 'faux' }).expect(401);
    }
    const blocked = await request(app).post('/api/auth/login').send(ADMIN).expect(429);
    expect(blocked.body.error.code).toBe('TOO_MANY_REQUESTS');
  });
});

describe('origine des requêtes', () => {
  it('refuse une écriture venant d\'un autre site', async () => {
    const { app } = createTestApp();
    await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://malveillant.example')
      .send(ADMIN)
      .expect(403);
  });

  it('autorise le frontend, avec cookies', async () => {
    const response = await request(createTestApp().app)
      .post('/api/auth/login')
      .set('Origin', FRONTEND_URL)
      .send(ADMIN)
      .expect(200);
    expect(response.headers['access-control-allow-origin']).toBe(FRONTEND_URL);
    expect(response.headers['access-control-allow-credentials']).toBe('true');
  });
});
