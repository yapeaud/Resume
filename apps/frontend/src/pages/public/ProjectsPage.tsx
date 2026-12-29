import { useSearchParams } from 'react-router-dom'
import { ProjectGrid } from '../../components/features/ProjectGrid'
import { ButtonLink } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { QueryResult } from '../../components/ui/QueryResult'
import { usePageMeta } from '../../hooks/usePageMeta'
import { useProjects } from '../../hooks/useProjects'
import { paths } from '../../routes/paths'

const PAGE_SIZE = 9

export function ProjectsPage() {
  usePageMeta('Projets', 'Découvrez mes projets.')
  const [searchParams] = useSearchParams()
  // Une adresse modifiée à la main (?page=abc) affiche la première page.
  const page = /^[1-9]\d{0,3}$/.test(searchParams.get('page') ?? '') ? Number(searchParams.get('page')) : 1
  const projects = useProjects({ page, pageSize: PAGE_SIZE })

  return (
    <>
      <PageHeader title="Projets" description="Une sélection de mes réalisations." />
      <h2 className="sr-only">Liste des projets</h2>
      <QueryResult query={projects}>
        {({ data, meta }) => {
          if (meta.total === 0) return <EmptyState title="Les projets arrivent bientôt." />
          if (data.length === 0) {
            return (
              <EmptyState title="Cette page n'existe pas.">
                <ButtonLink to={paths.projects}>Revenir à la première page</ButtonLink>
              </EmptyState>
            )
          }
          return (
            <>
              <ProjectGrid projects={data} />
              <Pagination
                meta={meta}
                label="Pagination des projets"
                hrefFor={(target) => `${paths.projects}?page=${target}`}
              />
            </>
          )
        }}
      </QueryResult>
    </>
  )
}
