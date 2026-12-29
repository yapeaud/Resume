import type { ReceivedMessage } from '@portfolio/shared'
import { useDeleteMessage, useUpdateMessageStatus } from '../../hooks/useMessages'
import { formatDateTime } from '../../services/format'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { buttonClass } from '../ui/button-styles'
import { Card } from '../ui/Card'
import { DeleteButton } from '../ui/DeleteButton'
import { ErrorMessage } from '../ui/ErrorMessage'
import { messageStatusLabels } from './status-labels'

export function MessageItem({ message }: { message: ReceivedMessage }) {
  const { id, name, email, subject, body, status, createdAt } = message
  const update = useUpdateMessageStatus(id)
  const remove = useDeleteMessage(id)
  const replyUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${subject}`)}`

  return (
    <Card>
      <Badge>{messageStatusLabels[status]}</Badge>
      <h2 className="mt-3 text-xl font-semibold wrap-break-word">{subject}</h2>
      <p className="mt-1 text-sm text-muted wrap-break-word">
        {name} ({email}), le <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
      </p>
      <p className="mt-4 whitespace-pre-wrap wrap-break-word">{body}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={replyUrl} className={buttonClass('primary')}>
          Répondre
        </a>
        <Button
          variant="secondary"
          disabled={update.isPending}
          onClick={() => update.mutate(status === 'UNREAD' ? 'READ' : 'UNREAD')}
        >
          {status === 'UNREAD' ? 'Marquer comme lu' : 'Marquer comme non lu'}
        </Button>
        {status !== 'ARCHIVED' && (
          <Button variant="secondary" disabled={update.isPending} onClick={() => update.mutate('ARCHIVED')}>
            Archiver
          </Button>
        )}
        <DeleteButton title="Supprimer ce message ?" itemName={subject} mutation={remove} />
      </div>
      {update.error && (
        <div className="mt-4">
          <ErrorMessage error={update.error} />
        </div>
      )}
    </Card>
  )
}
