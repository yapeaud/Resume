import { beforeEach, describe, expect, it } from 'vitest';
import { ProjectService } from '../../src/services/project.service';
import { slugify } from '../../src/services/slugify';
import { InMemoryStore } from '../support/in-memory';

const input = { title: 'Projet', summary: 'Résumé' };

describe('ProjectService', () => {
  let now: Date;
  let projects: ProjectService;

  beforeEach(() => {
    now = new Date('2027-01-01T00:00:00Z');
    projects = new ProjectService(new InMemoryStore().projectRepository, () => now);
  });

  it('crée un brouillon non daté par défaut', async () => {
    expect(await projects.create(input)).toMatchObject({ status: 'DRAFT', publishedAt: null, slug: 'projet' });
  });

  it('conserve la date de première publication', async () => {
    const { id } = await projects.create(input);
    const firstPublication = now;
    await projects.update(id, { status: 'PUBLISHED' });

    now = new Date('2027-06-01T00:00:00Z');
    await projects.update(id, { status: 'DRAFT' });
    const republished = await projects.update(id, { status: 'PUBLISHED' });
    expect(republished.publishedAt).toEqual(firstPublication);
  });

  it('ne change pas le slug quand le titre change', async () => {
    const { id } = await projects.create(input);
    expect(await projects.update(id, { title: 'Autre titre' })).toMatchObject({ slug: 'projet' });
  });

  it('demande un slug si le titre ne permet pas d\'en déduire un', async () => {
    await expect(projects.create({ ...input, title: '日本' })).rejects.toMatchObject({ status: 400 });
  });
});

describe('slugify', () => {
  it.each([
    ['Développement d\'une API', 'developpement-d-une-api'],
    ['  --C++ & Rust!  ', 'c-rust'],
    ['日本', ''],
  ])('%s → %s', (title, slug) => {
    expect(slugify(title)).toBe(slug);
  });
});
