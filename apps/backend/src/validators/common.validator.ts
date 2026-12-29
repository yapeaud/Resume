import { z } from 'zod';

export const idParams = z.object({ id: z.uuid() });

export const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export type Pagination = z.infer<typeof paginationQuery>;
export type Page<T> = { items: T[]; total: number };

export const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());
