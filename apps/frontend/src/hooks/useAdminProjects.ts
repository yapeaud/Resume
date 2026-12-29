import type { CreateProjectInput, UpdateProjectInput } from '@portfolio/shared'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  createProject,
  deleteProject,
  fetchAdminProject,
  fetchAdminProjects,
  updateProject,
  type AdminProjectListParams,
} from '../services/admin-projects'
import { useAdminMutation } from './useAdminMutation'

export const useAdminProjects = (params: AdminProjectListParams) =>
  useQuery({
    queryKey: ['admin', 'projects', 'list', params],
    queryFn: () => fetchAdminProjects(params),
    placeholderData: keepPreviousData,
  })

export const useAdminProject = (id: string) =>
  useQuery({
    queryKey: ['admin', 'projects', 'detail', id],
    queryFn: () => fetchAdminProject(id),
    // Le formulaire copie ces données à l'ouverture : une version en cache
    // pourrait écraser des changements plus récents à l'enregistrement.
    gcTime: 0,
    staleTime: Infinity,
  })

export const useCreateProject = () => useAdminMutation((project: CreateProjectInput) => createProject(project))

export const useUpdateProject = (id: string) =>
  useAdminMutation((changes: UpdateProjectInput) => updateProject(id, changes))

export const useDeleteProject = (id: string) => useAdminMutation<void>(() => deleteProject(id))
