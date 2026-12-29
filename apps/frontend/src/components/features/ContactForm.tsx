import { zodResolver } from '@hookform/resolvers/zod'
import { contactBody } from '@portfolio/shared'
import { useForm } from 'react-hook-form'
import { useSendMessage } from '../../hooks/useContact'
import { Button } from '../ui/Button'
import { ErrorMessage } from '../ui/ErrorMessage'
import { TextArea, TextField } from '../ui/Field'

export function ContactForm() {
  const send = useSendMessage()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactBody),
    defaultValues: { name: '', email: '', subject: '', body: '', website: '' },
  })

  if (send.isSuccess) {
    return (
      <div role="status" className="space-y-4 rounded-xl border border-line bg-panel p-6">
        <p className="font-medium">Votre message a bien été envoyé. Merci !</p>
        <Button variant="secondary" onClick={() => send.reset()}>
          Envoyer un autre message
        </Button>
      </div>
    )
  }

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={handleSubmit((message) => send.mutate(message, { onSuccess: () => reset() }))}
    >
      <TextField label="Nom" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <TextField label="Sujet" error={errors.subject?.message} {...register('subject')} />
      <TextArea label="Message" error={errors.body?.message} {...register('body')} />
      {/* Champ piège : seuls les robots le voient et le remplissent. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <TextField label="Ne pas remplir" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>
      <ErrorMessage error={send.error} />
      <Button type="submit" disabled={send.isPending}>
        {send.isPending ? 'Envoi en cours…' : 'Envoyer'}
      </Button>
    </form>
  )
}
