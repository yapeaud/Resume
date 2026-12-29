import { QueryCache, QueryClient } from '@tanstack/react-query'
import { sessionKey } from './auth'
import { ApiError, isStatus } from './http'

const isClientError = (error: Error) =>
  error instanceof ApiError && error.status !== undefined && error.status < 500

export function createQueryClient(maxRetries = 2): QueryClient {
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      // Session expirée pendant la navigation : RequireAuth renvoie alors vers la connexion.
      onError: (error) => {
        if (isStatus(error, 401)) client.setQueryData(sessionKey, null)
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        // Réessayer une erreur 4xx donnerait le même résultat.
        retry: (failures, error) => !isClientError(error) && failures < maxRetries,
      },
    },
  })
  return client
}
