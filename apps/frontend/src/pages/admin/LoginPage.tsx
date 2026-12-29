import { Link, Navigate, useLocation } from 'react-router-dom'
import { LoginForm } from '../../components/features/LoginForm'
import { PageHeader } from '../../components/ui/PageHeader'
import { useSession } from '../../hooks/useAuth'
import { usePageMeta } from '../../hooks/usePageMeta'
import { paths } from '../../routes/paths'

export function LoginPage() {
  usePageMeta('Connexion')
  const { data: user } = useSession()
  const location = useLocation()

  // Couvre à la fois une connexion réussie et une visite en étant déjà connecté.
  if (user) {
    const from: unknown = location.state?.from
    return <Navigate to={typeof from === 'string' ? from : paths.admin} replace />
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <PageHeader title="Connexion" description="Espace administrateur" />
      <LoginForm />
      <Link to={paths.home} className="mt-8 text-accent underline-offset-4 hover:underline">
        ← Retour au site
      </Link>
    </main>
  )
}
