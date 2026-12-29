import type { AdminProject } from '@portfolio/shared'
import { Link } from 'react-router-dom'
import { useDeleteProject, useUpdateProject } from '../../hooks/useAdminProjects'
import { paths } from '../../routes/paths'
import { formatDate } from '../../services/format'
import { Badge } from '../ui/Badge'
import { Button, ButtonLink } from '../ui/Button'
import { Card } from '../ui/Card'
import { DeleteButton } from '../ui/DeleteButton'
import { ErrorMessage } from '../ui/ErrorMessage'
import { projectStatusLabels } from './status-labels'

export function AdminProjectItem({ project }: { project: AdminProject }) {
  const { id, title, slug, status, featured, position, updatedAt } = project
  const update = useUpdateProject(id)
  const remove = useDeleteProject(id)
  const isPublished = status === 'PUBLISHED'

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{projectStatusLabels[status]}</Badge>
        {featured && <Badge>Mis en avant</Badge>}
      </div>
      <h2 className="mt-3 text-xl font-semibold wrap-break-word">
        <Link to={paths.editProject(id)} className="hover:text-accent">
          {title}
        </Link>
      </h2>
      <p className="mt-1 text-sm text-muted">
        Position {position}, modifié le {formatDate(updatedAt)}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          variant="secondary"
          disabled={update.isPending}
          aria-label={`${isPublished ? 'Dépublier' : 'Publier'} « ${title} »`}
          onClick={() => update.mutate({ status: isPublished ? 'DRAFT' : 'PUBLISHED' })}
        >
          {isPublished ? 'Dépublier' : 'Publier'}
        </Button>
        {isPublished && (
          <ButtonLink variant="secondary" to={paths.project(slug)} aria-label={`Voir « ${title} » sur le site`}>
            Voir
          </ButtonLink>
        )}
        <DeleteButton title="Supprimer ce projet ?" itemName={title} mutation={remove} />
      </div>
      {update.error && (
        <div className="mt-4">
          <ErrorMessage error={update.error} />
        </div>
      )}
    </Card>
  )
}
