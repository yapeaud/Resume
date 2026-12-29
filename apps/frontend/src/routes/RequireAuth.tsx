import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ErrorState } from '../components/ui/ErrorState'
import { Spinner } from '../components/ui/Spinner'
import { useSession } from '../hooks/useAuth'
import { paths } from './paths'

/** Confort de navigation uniquement : c'est l'API qui protège réellement les données. */
export function RequireAuth() {
  const session = useSession()
  const location = useLocation()

  if (session.data) return <Outlet />
  if (session.isPending) return <Spinner label="Vérification de la session" />
  if (session.isError) return <ErrorState error={session.error} onRetry={() => void session.refetch()} />
  return <Navigate to={paths.login} replace state={{ from: location.pathname }} />
}
