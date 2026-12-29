import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'

/** Affichée si une page plante ou si son code n'a pas pu être téléchargé. */
export function CrashPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <PageHeader title="Une erreur est survenue" description="Rechargez la page pour réessayer." />
      <Button onClick={() => window.location.reload()}>Recharger la page</Button>
    </main>
  )
}
