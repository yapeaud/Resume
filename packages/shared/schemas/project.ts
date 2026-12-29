import { z } from 'zod';
import { paginationQuery } from './common';

// Limiter le protocole empêche d'enregistrer des liens « javascript: ».
const httpUrl = z
  .url({ protocol: /^https?$/, error: 'Adresse web invalide (https://…)' })
  .max(2048, 'Adresse trop longue');
const slug = z
  .string()
  .max(120, '120 caractères maximum')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Minuscules, chiffres et tirets uniquement');

export const projectStatus = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);

const projectFields = z.strictObject({
  title: z.string().trim().min(1, 'Titre requis').max(120, '120 caractères maximum'),
  slug: slug.optional(),
  summary: z.string().trim().min(1, 'Résumé requis').max(300, '300 caractères maximum'),
  content: z.string().max(50_000, '50 000 caractères maximum'),
  status: projectStatus,
  featured: z.boolean(),
  position: z
    .number('Nombre requis')
    .int('Nombre entier requis')
    .min(0, 'Nombre positif requis')
    .max(10_000, '10 000 maximum'),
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

export type ProjectStatus = z.infer<typeof projectStatus>;
export type CreateProjectInput = z.infer<typeof createProjectBody>;
export type UpdateProjectInput = z.infer<typeof updateProjectBody>;
export type PublicProjectsQuery = z.infer<typeof publicProjectsQuery>;
export type AdminProjectsQuery = z.infer<typeof adminProjectsQuery>;
