import { ButtonLink } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { usePageMeta } from '../../hooks/usePageMeta'
import { paths } from '../../routes/paths'

export function NotFoundPage() {
  usePageMeta('Page introuvable')
  return (
    <>
      <PageHeader title="Page introuvable" description="Cette page n'existe pas ou n'est plus disponible." />
      <ButtonLink to={paths.home}>Retour à l'accueil</ButtonLink>
    </>
  )
}
