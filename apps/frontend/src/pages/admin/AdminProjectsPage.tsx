import { useSearchParams } from 'react-router-dom'
import { AdminProjectItem } from '../../components/features/AdminProjectItem'
import { projectStatusLabels } from '../../components/features/status-labels'
import { ButtonLink } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { PaginatedList } from '../../components/ui/PaginatedList'
import { StatusFilter } from '../../components/ui/StatusFilter'
import { useAdminProjects } from '../../hooks/useAdminProjects'
import { usePageMeta } from '../../hooks/usePageMeta'
import { listUrl, readPage, readStatus } from '../../routes/list-params'
import { paths } from '../../routes/paths'

export function AdminProjectsPage() {
  usePageMeta('Gestion des projets')
  const [params] = useSearchParams()
  const status = readStatus(params, projectStatusLabels)
  const projects = useAdminProjects({ page: readPage(params), pageSize: 10, status })

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-6">
        <PageHeader title="Projets" />
        <div className="mb-8">
          <ButtonLink to={paths.newProject}>Nouveau projet</ButtonLink>
        </div>
      </div>
      <StatusFilter path={paths.adminProjects} labels={projectStatusLabels} current={status} />
      <PaginatedList
        query={projects}
        emptyTitle="Aucun projet à afficher."
        paginationLabel="Pagination des projets"
        hrefFor={(page) => listUrl(paths.adminProjects, page, status)}
      >
        {(items) => (
          <ul className="space-y-4">
            {items.map((project) => (
              <li key={project.id}>
                <AdminProjectItem project={project} />
              </li>
            ))}
          </ul>
        )}
      </PaginatedList>
    </>
  )
}
