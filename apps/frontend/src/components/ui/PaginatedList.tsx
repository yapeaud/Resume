import type { PageResponse } from '@portfolio/shared'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { ButtonLink } from './Button'
import { EmptyState } from './EmptyState'
import { Pagination } from './Pagination'
import { QueryResult } from './QueryResult'

type Props<T> = {
  query: UseQueryResult<PageResponse<T>>
  emptyTitle: string
  paginationLabel: string
  hrefFor: (page: number) => string
  children: (items: T[]) => ReactNode
}

export function PaginatedList<T>({ query, emptyTitle, paginationLabel, hrefFor, children }: Props<T>) {
  return (
    <QueryResult query={query}>
      {({ data, meta }) => {
        if (meta.total === 0) return <EmptyState title={emptyTitle} />
        // Adresse modifiée à la main, ou dernier élément de la page supprimé.
        if (data.length === 0) {
          return (
            <EmptyState title="Cette page est vide.">
              <ButtonLink to={hrefFor(1)}>Revenir à la première page</ButtonLink>
            </EmptyState>
          )
        }
        return (
          <>
            {children(data)}
            <Pagination meta={meta} label={paginationLabel} hrefFor={hrefFor} />
          </>
        )
      }}
    </QueryResult>
  )
}
