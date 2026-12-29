import { useSearchParams } from 'react-router-dom'
import { MessageItem } from '../../components/features/MessageItem'
import { messageStatusLabels } from '../../components/features/status-labels'
import { PageHeader } from '../../components/ui/PageHeader'
import { PaginatedList } from '../../components/ui/PaginatedList'
import { StatusFilter } from '../../components/ui/StatusFilter'
import { useMessages } from '../../hooks/useMessages'
import { usePageMeta } from '../../hooks/usePageMeta'
import { listUrl, readPage, readStatus } from '../../routes/list-params'
import { paths } from '../../routes/paths'

export function MessagesPage() {
  usePageMeta('Messages')
  const [params] = useSearchParams()
  const status = readStatus(params, messageStatusLabels)
  const messages = useMessages({ page: readPage(params), pageSize: 10, status })

  return (
    <>
      <PageHeader title="Messages" />
      <StatusFilter path={paths.messages} labels={messageStatusLabels} current={status} />
      <PaginatedList
        query={messages}
        emptyTitle="Aucun message à afficher."
        paginationLabel="Pagination des messages"
        hrefFor={(page) => listUrl(paths.messages, page, status)}
      >
        {(items) => (
          <ul className="space-y-4">
            {items.map((message) => (
              <li key={message.id}>
                <MessageItem message={message} />
              </li>
            ))}
          </ul>
        )}
      </PaginatedList>
    </>
  )
}
