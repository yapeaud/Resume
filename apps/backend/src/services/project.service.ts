import type { Project } from '../../generated/prisma/client';
import { NotFoundError, ValidationError } from '../errors/app-error';
import type { ProjectRepository } from '../repositories/project.repository';
import type { Page } from '../validators/common.validator';
import type {
  AdminProjectsQuery,
  CreateProjectInput,
  PublicProjectsQuery,
  UpdateProjectInput,
} from '../validators/project.validator';
import { slugify } from './slugify';

export type PublicProject = Pick<
  Project,
  'title' | 'slug' | 'summary' | 'content' | 'featured' | 'repoUrl' | 'demoUrl' | 'publishedAt'
>;
export type PublicProjectSummary = Omit<PublicProject, 'content'>;

function toSummary(project: Project): PublicProjectSummary {
  const { title, slug, summary, featured, repoUrl, demoUrl, publishedAt } = project;
  return { title, slug, summary, featured, repoUrl, demoUrl, publishedAt };
}

export class ProjectService {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async listPublished({ featured, ...pagination }: PublicProjectsQuery): Promise<Page<PublicProjectSummary>> {
    const { items, total } = await this.projects.findPage({ status: 'PUBLISHED', featured }, pagination);
    return { items: items.map(toSummary), total };
  }

  async getPublished(slug: string): Promise<PublicProject> {
    const project = await this.projects.findBySlug(slug);
    // Même réponse qu'un slug inconnu, pour ne pas révéler l'existence d'un brouillon.
    if (project?.status !== 'PUBLISHED') throw new NotFoundError('Projet introuvable');
    return { ...toSummary(project), content: project.content };
  }

  list({ status, ...pagination }: AdminProjectsQuery): Promise<Page<Project>> {
    return this.projects.findPage({ status }, pagination);
  }

  async get(id: string): Promise<Project> {
    const project = await this.projects.findById(id);
    if (!project) throw new NotFoundError('Projet introuvable');
    return project;
  }

  async create(input: CreateProjectInput): Promise<Project> {
    const slug = input.slug ?? slugify(input.title);
    if (!slug) {
      throw new ValidationError([
        { path: 'body.slug', message: 'Slug requis : il ne peut pas être déduit de ce titre' },
      ]);
    }
    return this.projects.create({
      ...input,
      slug,
      content: input.content ?? '',
      publishedAt: input.status === 'PUBLISHED' ? this.now() : null,
    });
  }

  /** Le slug ne suit pas le titre : le modifier casserait les liens déjà partagés. */
  async update(id: string, input: UpdateProjectInput): Promise<Project> {
    const current = await this.get(id);
    const isFirstPublication = input.status === 'PUBLISHED' && current.publishedAt === null;
    const updated = await this.projects.update(id, {
      ...input,
      ...(isFirstPublication && { publishedAt: this.now() }),
    });
    if (!updated) throw new NotFoundError('Projet introuvable');
    return updated;
  }

  async delete(id: string): Promise<void> {
    if (!(await this.projects.delete(id))) throw new NotFoundError('Projet introuvable');
  }
}
