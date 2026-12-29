import type { PageMeta } from '@portfolio/shared'
import { ButtonLink } from './Button'

type Props = { meta: PageMeta; label: string; hrefFor: (page: number) => string }

export function Pagination({ meta: { page, pageSize, total }, label, hrefFor }: Props) {
  const pageCount = Math.ceil(total / pageSize)
  if (pageCount <= 1) return null
  return (
    <nav aria-label={label} className="mt-10 flex flex-wrap items-center justify-center gap-4">
      {page > 1 && (
        <ButtonLink variant="secondary" to={hrefFor(page - 1)}>
          Précédent
        </ButtonLink>
      )}
      <span className="text-muted">
        Page {page} sur {pageCount}
      </span>
      {page < pageCount && (
        <ButtonLink variant="secondary" to={hrefFor(page + 1)}>
          Suivant
        </ButtonLink>
      )}
    </nav>
  )
}
