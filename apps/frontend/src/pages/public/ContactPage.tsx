import { ContactForm } from '../../components/features/ContactForm'
import { PageHeader } from '../../components/ui/PageHeader'
import { usePageMeta } from '../../hooks/usePageMeta'

export function ContactPage() {
  usePageMeta('Contact', 'Envoyez-moi un message.')
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Contact" description="Une question ou un projet ? Écrivez-moi." />
      <ContactForm />
    </div>
  )
}
