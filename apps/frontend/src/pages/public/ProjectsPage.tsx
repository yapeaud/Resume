import { useSearchParams } from 'react-router-dom'
import { ProjectGrid } from '../../components/features/ProjectGrid'
import { PageHeader } from '../../components/ui/PageHeader'
import { PaginatedList } from '../../components/ui/PaginatedList'
import { usePageMeta } from '../../hooks/usePageMeta'
import { useProjects } from '../../hooks/useProjects'
import { listUrl, readPage } from '../../routes/list-params'
import { paths } from '../../routes/paths'

export function ProjectsPage() {
  usePageMeta('Projets', 'Découvrez mes projets.')
  const [params] = useSearchParams()
  const projects = useProjects({ page: readPage(params), pageSize: 9 })

  return (
    <>
      <PageHeader title="Projets" description="Une sélection de mes réalisations." />
      <h2 className="sr-only">Liste des projets</h2>
      <PaginatedList
        query={projects}
        emptyTitle="Les projets arrivent bientôt."
        paginationLabel="Pagination des projets"
        hrefFor={(page) => listUrl(paths.projects, page)}
      >
        {(items) => <ProjectGrid projects={items} />}
      </PaginatedList>
    </>
  )
}
