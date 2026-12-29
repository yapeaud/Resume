import type { PublicProjectSummary } from '@portfolio/shared'
import { Link } from 'react-router-dom'
import { paths } from '../../routes/paths'
import { Card } from '../ui/Card'

export function ProjectCard({ project }: { project: PublicProjectSummary }) {
  return (
    <Card>
      <h3 className="text-xl font-semibold wrap-break-word">
        {/* Le pseudo-élément rend toute la carte cliquable, avec un seul lien pour les lecteurs d'écran. */}
        <Link
          to={paths.project(project.slug)}
          className="after:absolute after:inset-0 after:rounded-xl hover:text-accent"
        >
          {project.title}
        </Link>
      </h3>
      <p className="mt-3 text-muted wrap-break-word">{project.summary}</p>
    </Card>
  )
}
