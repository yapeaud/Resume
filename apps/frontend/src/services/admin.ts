import type { PageResponse } from '@portfolio/shared'
import { http } from './http'

export type DashboardCounts = { published: number; drafts: number; unread: number }

async function count(path: string, status: string): Promise<number> {
  // Seul le total compte : une page d'un élément suffit.
  const { data } = await http.get<PageResponse<unknown>>(path, { params: { status, pageSize: 1 } })
  return data.meta.total
}

export async function fetchDashboardCounts(): Promise<DashboardCounts> {
  const [published, drafts, unread] = await Promise.all([
    count('/admin/projects', 'PUBLISHED'),
    count('/admin/projects', 'DRAFT'),
    count('/admin/messages', 'UNREAD'),
  ])
  return { published, drafts, unread }
}
