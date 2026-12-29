import type { Page, Pagination } from '../validators/common.validator';

export const paginated = <T>({ items, total }: Page<T>, { page, pageSize }: Pagination) => ({
  data: items,
  meta: { page, pageSize, total },
});
