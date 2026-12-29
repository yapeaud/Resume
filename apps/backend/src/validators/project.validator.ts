import { z } from 'zod';
import { paginationQuery } from './common.validator';

// Limiter le protocole empêche d'enregistrer des liens « javascript: ».
const httpUrl = z.url({ protocol: /^https?$/ }).max(2048);
const slug = z
  .string()
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Minuscules, chiffres et tirets uniquement');

export const projectStatus = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);

const projectFields = z.strictObject({
  title: z.string().trim().min(1).max(120),
  slug: slug.optional(),
  summary: z.string().trim().min(1).max(300),
  content: z.string().max(50_000),
  status: projectStatus,
  featured: z.boolean(),
  position: z.number().int().min(0).max(10_000),
  repoUrl: httpUrl.nullable(),
  demoUrl: httpUrl.nullable(),
});

export const createProjectBody = projectFields.partial({
  content: true,
  status: true,
  featured: true,
  position: true,
  repoUrl: true,
  demoUrl: true,
});

export const updateProjectBody = projectFields
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Aucun champ à modifier');

export const slugParams = z.object({ slug });

export const publicProjectsQuery = paginationQuery.extend({
  featured: z.stringbool().optional(),
});

export const adminProjectsQuery = paginationQuery.extend({
  status: projectStatus.optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectBody>;
export type UpdateProjectInput = z.infer<typeof updateProjectBody>;
export type PublicProjectsQuery = z.infer<typeof publicProjectsQuery>;
export type AdminProjectsQuery = z.infer<typeof adminProjectsQuery>;
