import type { PublicProjectSummary } from '@portfolio/shared'
import { ProjectCard } from './ProjectCard'

export function ProjectGrid({ projects }: { projects: PublicProjectSummary[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <li key={project.slug} className="min-w-0">
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  )
}
