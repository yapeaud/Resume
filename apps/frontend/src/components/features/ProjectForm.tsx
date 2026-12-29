import { zodResolver } from '@hookform/resolvers/zod'
import { createProjectBody, type AdminProject, type CreateProjectInput } from '@portfolio/shared'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { paths } from '../../routes/paths'
import { Button, ButtonLink } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { ErrorMessage } from '../ui/ErrorMessage'
import { CheckboxField, SelectField, TextArea, TextField } from '../ui/Field'
import { MarkdownContent } from '../ui/MarkdownContent'
import { projectStatusLabels } from './status-labels'

const statusOptions = Object.entries(projectStatusLabels).map(([value, label]) => ({ value, label }))

const emptyToNull = (value: string | null) => value || null
const emptyToUndefined = (value: string | undefined) => value || undefined

/** Ne garde que les champs modifiables : l'API refuse les autres. */
function toFormValues(project?: AdminProject): CreateProjectInput {
  return {
    title: project?.title ?? '',
    slug: project?.slug,
    summary: project?.summary ?? '',
    content: project?.content ?? '',
    status: project?.status ?? 'DRAFT',
    featured: project?.featured ?? false,
    position: project?.position ?? 0,
    repoUrl: project?.repoUrl ?? null,
    demoUrl: project?.demoUrl ?? null,
  }
}

type Props = {
  /** Absent pour une création. */
  project?: AdminProject
  /** Mutation de création ou de modification. */
  save: {
    mutate: (values: CreateProjectInput, options: { onSuccess: () => void }) => void
    isPending: boolean
    error: Error | null
  }
}

export function ProjectForm({ project, save }: Props) {
  const navigate = useNavigate()
  const [showPreview, setShowPreview] = useState(false)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm({ resolver: zodResolver(createProjectBody), defaultValues: toFormValues(project) })
  const content = useWatch({ control, name: 'content' })
  const { blocker, allowLeaving } = useUnsavedChanges(isDirty)

  const submit = handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: () => {
        allowLeaving()
        void navigate(paths.adminProjects)
      },
    }),
  )

  return (
    <form noValidate className="max-w-3xl space-y-6" onSubmit={submit}>
      <TextField label="Titre" error={errors.title?.message} {...register('title')} />
      <TextField
        label="Adresse de la page"
        hint={
          project
            ? 'La modifier casse les liens déjà partagés vers ce projet.'
            : 'Par exemple « mon-projet ». Laissez vide pour la déduire du titre.'
        }
        error={errors.slug?.message}
        // En modification, un champ vidé doit afficher une erreur plutôt qu'être ignoré.
        {...register('slug', project ? {} : { setValueAs: emptyToUndefined })}
      />
      <TextArea
        label="Résumé"
        rows={3}
        hint="Affiché dans la liste des projets."
        error={errors.summary?.message}
        {...register('summary')}
      />
      <TextArea
        label="Contenu"
        rows={14}
        hint="Mise en forme Markdown : ## Titre, **gras**, - liste, [lien](https://…)."
        error={errors.content?.message}
        {...register('content')}
      />
      <Button variant="secondary" aria-expanded={showPreview} onClick={() => setShowPreview(!showPreview)}>
        {showPreview ? 'Masquer l\'aperçu' : 'Afficher l\'aperçu'}
      </Button>
      {showPreview && (
        <section aria-label="Aperçu du contenu" className="rounded-xl border border-line p-6">
          <MarkdownContent>{content || '*Aucun contenu.*'}</MarkdownContent>
        </section>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          label="Lien de la démo"
          type="url"
          placeholder="https://"
          error={errors.demoUrl?.message}
          {...register('demoUrl', { setValueAs: emptyToNull })}
        />
        <TextField
          label="Lien du code"
          type="url"
          placeholder="https://"
          error={errors.repoUrl?.message}
          {...register('repoUrl', { setValueAs: emptyToNull })}
        />
        <SelectField label="Statut" options={statusOptions} error={errors.status?.message} {...register('status')} />
        <TextField
          label="Position"
          type="number"
          min={0}
          hint="Les plus petits nombres s'affichent en premier."
          error={errors.position?.message}
          {...register('position', { valueAsNumber: true })}
        />
      </div>
      <CheckboxField label="Mettre en avant sur la page d'accueil" {...register('featured')} />

      <ErrorMessage error={save.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
        <ButtonLink variant="secondary" to={paths.adminProjects}>
          Annuler
        </ButtonLink>
      </div>

      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title="Quitter sans enregistrer ?"
          description="Vos modifications seront perdues."
          confirmLabel="Quitter sans enregistrer"
          onConfirm={() => blocker.proceed()}
          onCancel={() => blocker.reset()}
        />
      )}
    </form>
  )
}
