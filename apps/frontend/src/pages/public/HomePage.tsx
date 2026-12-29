import { ProjectGrid } from '../../components/features/ProjectGrid'
import { ButtonLink } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { QueryResult } from '../../components/ui/QueryResult'
import { Section } from '../../components/ui/Section'
import { profile } from '../../content/profile'
import { usePageMeta } from '../../hooks/usePageMeta'
import { useProjects } from '../../hooks/useProjects'
import { paths } from '../../routes/paths'

export function HomePage() {
  usePageMeta(profile.headline)
  const featured = useProjects({ featured: true, pageSize: 3 })

  return (
    <>
      <div className="py-6 sm:py-12">
        <p className="text-lg font-medium text-accent">{profile.headline}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-balance wrap-break-word sm:text-6xl">
          {profile.name}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted sm:text-xl">{profile.introduction}</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <ButtonLink to={paths.projects}>Voir mes projets</ButtonLink>
          <ButtonLink variant="secondary" to={paths.contact}>
            Me contacter
          </ButtonLink>
        </div>
      </div>
      <Section title="Projets mis en avant">
        <QueryResult query={featured}>
          {({ data }) =>
            data.length > 0 ? <ProjectGrid projects={data} /> : <EmptyState title="Les projets arrivent bientôt." />
          }
        </QueryResult>
      </Section>
    </>
  )
}
