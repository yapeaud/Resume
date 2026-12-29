import { useParams } from 'react-router-dom'
import { ProjectForm } from '../../components/features/ProjectForm'
import { ButtonLink } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { QueryResult } from '../../components/ui/QueryResult'
import { useAdminProject, useUpdateProject } from '../../hooks/useAdminProjects'
import { usePageMeta } from '../../hooks/usePageMeta'
import { paths } from '../../routes/paths'
import { isStatus } from '../../services/http'

export function EditProjectPage() {
  usePageMeta('Modifier un projet')
  const { id = '' } = useParams()
  const project = useAdminProject(id)
  const update = useUpdateProject(id)
  // 400 : l'identifiant présent dans l'adresse est mal formé.
  const isMissing = isStatus(project.error, 404) || isStatus(project.error, 400)

  return (
    <>
      <PageHeader title="Modifier un projet" />
      {isMissing ? (
        <EmptyState title="Ce projet n'existe pas ou a été supprimé.">
          <ButtonLink to={paths.adminProjects}>Retour aux projets</ButtonLink>
        </EmptyState>
      ) : (
        <QueryResult query={project}>{(data) => <ProjectForm key={data.id} project={data} save={update} />}</QueryResult>
      )}
    </>
  )
}
