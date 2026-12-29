import type {
  AdminProject,
  CreateProjectInput,
  DataResponse,
  PageResponse,
  ProjectStatus,
  UpdateProjectInput,
} from '@portfolio/shared'
import { http } from './http'

export type AdminProjectListParams = { page: number; pageSize: number; status?: ProjectStatus }

export async function fetchAdminProjects(params: AdminProjectListParams): Promise<PageResponse<AdminProject>> {
  return (await http.get<PageResponse<AdminProject>>('/admin/projects', { params })).data
}

export async function fetchAdminProject(id: string): Promise<AdminProject> {
  return (await http.get<DataResponse<AdminProject>>(`/admin/projects/${encodeURIComponent(id)}`)).data.data
}

export async function createProject(project: CreateProjectInput): Promise<void> {
  await http.post('/admin/projects', project)
}

export async function updateProject(id: string, changes: UpdateProjectInput): Promise<void> {
  await http.patch(`/admin/projects/${id}`, changes)
}

export async function deleteProject(id: string): Promise<void> {
  await http.delete(`/admin/projects/${id}`)
}
