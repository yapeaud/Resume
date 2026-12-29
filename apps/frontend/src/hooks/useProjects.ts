import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchProject, fetchProjects, type ProjectListParams } from '../services/projects'

export function useProjects(params: ProjectListParams) {
  return useQuery({
    queryKey: ['projects', 'list', params],
    queryFn: () => fetchProjects(params),
    // Garde la page affichée pendant le chargement de la suivante.
    placeholderData: keepPreviousData,
  })
}

export function useProject(slug: string) {
  return useQuery({ queryKey: ['projects', 'detail', slug], queryFn: () => fetchProject(slug) })
}
