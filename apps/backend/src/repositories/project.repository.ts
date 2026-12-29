import type { Pagination } from '@portfolio/shared';
import type { PrismaClient, Project } from '../../generated/prisma/client';
import { ConflictError } from '../errors/app-error';
import { isUniqueViolation, nullIfMissing } from './prisma-errors';
import type { Page } from './page';

export type ProjectFilter = Partial<Pick<Project, 'status' | 'featured'>>;
export type ProjectChanges = Partial<Omit<Project, 'id' | 'createdAt' | 'updatedAt'>>;
export type NewProject = ProjectChanges & Pick<Project, 'title' | 'slug' | 'summary' | 'content'>;

export interface ProjectRepository {
  findPage(filter: ProjectFilter, pagination: Pagination): Promise<Page<Project>>;
  findById(id: string): Promise<Project | null>;
  findBySlug(slug: string): Promise<Project | null>;
  /** Lève ConflictError si le slug est déjà pris. */
  create(project: NewProject): Promise<Project>;
  /** Lève ConflictError si le slug est déjà pris ; renvoie null si le projet n'existe pas. */
  update(id: string, changes: ProjectChanges): Promise<Project | null>;
  delete(id: string): Promise<boolean>;
}

async function rejectDuplicateSlug<T>(operation: Promise<T>): Promise<T> {
  try {
    return await operation;
  } catch (error) {
    if (isUniqueViolation(error)) throw new ConflictError('Ce slug est déjà utilisé');
    throw error;
  }
}

export class PrismaProjectRepository implements ProjectRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findPage(where: ProjectFilter, { page, pageSize }: Pagination) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.project.findMany({
        where,
        // L'id départage les ex æquo : sans lui, un projet pourrait apparaître sur deux pages.
        orderBy: [{ position: 'asc' }, { createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.project.count({ where }),
    ]);
    return { items, total };
  }

  findById(id: string) {
    return this.prisma.project.findUnique({ where: { id } });
  }

  findBySlug(slug: string) {
    return this.prisma.project.findUnique({ where: { slug } });
  }

  create(data: NewProject) {
    return rejectDuplicateSlug(this.prisma.project.create({ data }));
  }

  update(id: string, data: ProjectChanges) {
    return rejectDuplicateSlug(nullIfMissing(this.prisma.project.update({ where: { id }, data })));
  }

  async delete(id: string) {
    const { count } = await this.prisma.project.deleteMany({ where: { id } });
    return count > 0;
  }
}
