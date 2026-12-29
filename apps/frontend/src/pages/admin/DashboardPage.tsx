import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { QueryResult } from '../../components/ui/QueryResult'
import { useDashboardCounts } from '../../hooks/useDashboard'
import { usePageMeta } from '../../hooks/usePageMeta'
import { listUrl } from '../../routes/list-params'
import { paths } from '../../routes/paths'

export function DashboardPage() {
  usePageMeta('Tableau de bord')
  const counts = useDashboardCounts()

  return (
    <>
      <PageHeader title="Tableau de bord" />
      <QueryResult query={counts}>
        {({ published, drafts, unread }) => (
          <dl className="grid gap-6 sm:grid-cols-3">
            <Stat label="Projets publiés" to={listUrl(paths.adminProjects, 1, 'PUBLISHED')} value={published} />
            <Stat label="Brouillons" to={listUrl(paths.adminProjects, 1, 'DRAFT')} value={drafts} />
            <Stat label="Messages non lus" to={listUrl(paths.messages, 1, 'UNREAD')} value={unread} />
          </dl>
        )}
      </QueryResult>
    </>
  )
}

function Stat({ label, to, value }: { label: string; to: string; value: number }) {
  return (
    <Card>
      <dt className="text-muted">
        <Link to={to} className="after:absolute after:inset-0 after:rounded-xl hover:text-accent">
          {label}
        </Link>
      </dt>
      <dd className="mt-2 text-4xl font-bold">{value}</dd>
    </Card>
  )
}
