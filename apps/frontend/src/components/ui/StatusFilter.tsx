import { Link } from 'react-router-dom'
import { listUrl } from '../../routes/list-params'

type Props = { path: string; labels: Record<string, string>; current: string | undefined }

export function StatusFilter({ path, labels, current }: Props) {
  const options = [{ status: undefined, label: 'Tous' }, ...Object.entries(labels).map(([status, label]) => ({ status, label }))]
  return (
    <nav aria-label="Filtrer par statut" className="mb-6">
      <ul className="flex flex-wrap gap-2">
        {options.map(({ status, label }) => (
          <li key={label}>
            <Link
              to={listUrl(path, 1, status)}
              aria-current={status === current ? 'true' : undefined}
              className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-muted hover:bg-panel aria-[current=true]:border-accent aria-[current=true]:font-semibold aria-[current=true]:text-accent"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
