import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { QueryResult } from '../../components/ui/QueryResult'
import { useDashboardCounts } from '../../hooks/useDashboard'
import { usePageMeta } from '../../hooks/usePageMeta'

export function DashboardPage() {
  usePageMeta('Tableau de bord')
  const counts = useDashboardCounts()

  return (
    <>
      <PageHeader title="Tableau de bord" />
      <QueryResult query={counts}>
        {({ published, drafts, unread }) => (
          <dl className="grid gap-6 sm:grid-cols-3">
            <Stat label="Projets publiés" value={published} />
            <Stat label="Brouillons" value={drafts} />
            <Stat label="Messages non lus" value={unread} />
          </dl>
        )}
      </QueryResult>
    </>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <dt className="text-muted">{label}</dt>
      <dd className="mt-2 text-4xl font-bold">{value}</dd>
    </Card>
  )
}
