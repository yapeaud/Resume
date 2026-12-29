import type { Pagination } from '@portfolio/shared';
import type { Page } from '../repositories/page';

export const paginated = <T>({ items, total }: Page<T>, { page, pageSize }: Pagination) => ({
  data: items,
  meta: { page, pageSize, total },
});
