import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createTestApp, loginAsAdmin } from '../support/test-app';

const project = { title: 'Mon Projet', summary: 'Résumé', content: 'Contenu' };
const message = {
  name: 'Alex',
  email: 'Alex@Example.com',
  subject: 'Bonjour',
  body: 'Un message assez long.',
};

describe('projets', () => {
  it('suit le cycle création, publication, suppression', async () => {
    const { app } = createTestApp();
    const admin = await loginAsAdmin(app);

    const created = await admin.post('/api/admin/projects').send(project).expect(201);
    const { id, slug } = created.body.data;
    expect(slug).toBe('mon-projet');

    // Un brouillon est invisible du public.
    await request(app).get(`/api/projects/${slug}`).expect(404);
    expect((await request(app).get('/api/projects')).body.meta.total).toBe(0);

    await admin.patch(`/api/admin/projects/${id}`).send({ status: 'PUBLISHED' }).expect(200);
    const detail = await request(app).get(`/api/projects/${slug}`).expect(200);
    expect(detail.body.data.content).toBe('Contenu');
    expect(detail.body.data).not.toHaveProperty('id');
    expect(detail.body.data).not.toHaveProperty('status');

    await admin.delete(`/api/admin/projects/${id}`).expect(204);
    await admin.delete(`/api/admin/projects/${id}`).expect(404);
  });

  it('refuse un slug déjà utilisé', async () => {
    const admin = await loginAsAdmin(createTestApp().app);
    await admin.post('/api/admin/projects').send(project).expect(201);
    const response = await admin.post('/api/admin/projects').send(project).expect(409);
    expect(response.body.error.code).toBe('CONFLICT');
  });

  it.each([
    ['titre absent', { summary: 'x' }, 'body.title'],
    ['lien javascript:', { ...project, demoUrl: 'javascript:alert(1)' }, 'body.demoUrl'],
    ['champ inconnu', { ...project, publishedAt: '2020-01-01' }, 'body'],
  ])('refuse une création invalide : %s', async (_case, body, path) => {
    const admin = await loginAsAdmin(createTestApp().app);
    const response = await admin.post('/api/admin/projects').send(body).expect(400);
    expect(response.body.error.details).toContainEqual(expect.objectContaining({ path }));
  });

  it('refuse une modification vide et un identifiant mal formé', async () => {
    const admin = await loginAsAdmin(createTestApp().app);
    const response = await admin.patch('/api/admin/projects/abc').send({}).expect(400);
    const paths = response.body.error.details.map((detail: { path: string }) => detail.path);
    expect(paths).toEqual(['params.id', 'body']);
  });

  it('pagine et filtre la liste publique', async () => {
    const { app } = createTestApp();
    const admin = await loginAsAdmin(app);
    for (const [title, featured] of [['A', true], ['B', false], ['C', true]] as const) {
      await admin.post('/api/admin/projects').send({ ...project, title, featured, status: 'PUBLISHED' });
    }
    const response = await request(app).get('/api/projects?featured=true&page=2&pageSize=1').expect(200);
    expect(response.body.meta).toEqual({ page: 2, pageSize: 1, total: 2 });
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]).toMatchObject({ slug: 'c' });
    await request(app).get('/api/projects?pageSize=1000').expect(400);
  });
});

describe('contact', () => {
  it('enregistre un message que l\'administrateur peut traiter', async () => {
    const { app } = createTestApp();
    await request(app).post('/api/contact').send(message).expect(201);

    const admin = await loginAsAdmin(app);
    const list = await admin.get('/api/admin/messages?status=UNREAD').expect(200);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].email).toBe('alex@example.com');

    const url = `/api/admin/messages/${list.body.data[0].id}`;
    await admin.patch(url).send({ status: 'READ' }).expect(200);
    expect((await admin.get('/api/admin/messages?status=UNREAD')).body.meta.total).toBe(0);
    await admin.delete(url).expect(204);
  });

  it('ignore les robots sans le leur signaler', async () => {
    const { app, store } = createTestApp();
    await request(app).post('/api/contact').send({ ...message, website: 'spam' }).expect(201);
    expect(store.messages).toHaveLength(0);
  });

  it('limite le nombre d\'envois', async () => {
    const { app } = createTestApp();
    for (let i = 0; i < 5; i++) await request(app).post('/api/contact').send(message).expect(201);
    await request(app).post('/api/contact').send(message).expect(429);
  });
});

describe('erreurs', () => {
  it('renvoie un format uniforme pour une route inconnue et un JSON invalide', async () => {
    const { app } = createTestApp();
    const missing = await request(app).get('/api/inconnu').expect(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');

    const malformed = await request(app)
      .post('/api/contact')
      .set('Content-Type', 'application/json')
      .send('{"name":')
      .expect(400);
    expect(malformed.body.error.code).toBe('INVALID_JSON');
  });

  it('refuse un corps trop volumineux', async () => {
    const body = { ...message, body: 'x'.repeat(200_000) };
    await request(createTestApp().app).post('/api/contact').send(body).expect(413);
  });

  it('ne divulgue pas le détail d\'une erreur interne', async () => {
    const { app, store } = createTestApp();
    store.projectRepository.findPage = async () => {
      throw new Error('connexion postgres://user:secret@db');
    };
    const response = await request(app).get('/api/projects').expect(500);
    expect(response.body.error.code).toBe('INTERNAL_ERROR');
    expect(response.text).not.toContain('secret');
  });

  it('signale une base de données injoignable', async () => {
    const { app } = createTestApp({ checkDatabase: () => Promise.reject(new Error('ECONNREFUSED')) });
    await request(app).get('/api').expect(200);
    await request(app).get('/api/health/ready').expect(503);
  });
});
