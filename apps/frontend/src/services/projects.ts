import type { DataResponse, PageResponse, PublicProject, PublicProjectSummary } from '@portfolio/shared'
import { http } from './http'

export type ProjectListParams = { page?: number; pageSize?: number; featured?: boolean }

export async function fetchProjects(params: ProjectListParams): Promise<PageResponse<PublicProjectSummary>> {
  return (await http.get<PageResponse<PublicProjectSummary>>('/projects', { params })).data
}

export async function fetchProject(slug: string): Promise<PublicProject> {
  return (await http.get<DataResponse<PublicProject>>(`/projects/${encodeURIComponent(slug)}`)).data.data
}
