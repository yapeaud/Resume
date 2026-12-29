import type { PublicProject } from '@portfolio/shared'
import Markdown, { type Components } from 'react-markdown'
import { Link, useParams } from 'react-router-dom'
import { ExternalButtonLink } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { QueryResult } from '../../components/ui/QueryResult'
import { usePageMeta } from '../../hooks/usePageMeta'
import { useProject } from '../../hooks/useProjects'
import { paths } from '../../routes/paths'
import { isStatus } from '../../services/http'
import { NotFoundPage } from './NotFoundPage'

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })

// La page a déjà son h1 : un titre de niveau 1 dans le contenu devient un h2.
const markdownComponents: Components = { h1: 'h2' }

export function ProjectPage() {
  const { slug = '' } = useParams()
  const project = useProject(slug)

  // 400 : l'adresse ne peut correspondre à aucun projet.
  if (isStatus(project.error, 404) || isStatus(project.error, 400)) return <NotFoundPage />
  return <QueryResult query={project}>{(data) => <ProjectDetails project={data} />}</QueryResult>
}

function ProjectDetails({ project }: { project: PublicProject }) {
  const { title, summary, content, publishedAt, demoUrl, repoUrl } = project
  usePageMeta(title, summary)

  return (
    <article>
      <Link to={paths.projects} className="mb-8 inline-block text-accent underline-offset-4 hover:underline">
        ← Tous les projets
      </Link>
      <PageHeader title={title} description={summary} />
      {publishedAt && (
        <p className="-mt-6 mb-8 text-sm text-muted">
          Publié le <time dateTime={publishedAt}>{dateFormat.format(new Date(publishedAt))}</time>
        </p>
      )}
      {(demoUrl || repoUrl) && (
        <div className="mb-10 flex flex-wrap gap-4">
          {demoUrl && (
            <ExternalButtonLink variant="primary" href={demoUrl}>
              Voir la démo
            </ExternalButtonLink>
          )}
          {repoUrl && <ExternalButtonLink href={repoUrl}>Voir le code</ExternalButtonLink>}
        </div>
      )}
      <div className="prose max-w-3xl">
        <Markdown components={markdownComponents}>{content}</Markdown>
      </div>
    </article>
  )
}
