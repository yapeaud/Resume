import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { ErrorState } from './ErrorState'
import { Spinner } from './Spinner'

type Props<T> = { query: UseQueryResult<T>; children: (data: T) => ReactNode }

/** Affiche le chargement et l'erreur d'une requête ; children ne reçoit que des données prêtes. */
export function QueryResult<T>({ query, children }: Props<T>) {
  if (query.data !== undefined) return children(query.data)
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />
  return <Spinner />
}
