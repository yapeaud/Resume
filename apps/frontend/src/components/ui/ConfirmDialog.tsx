import { useId, useLayoutEffect, useRef } from 'react'
import { Button } from './Button'
import { ErrorMessage } from './ErrorMessage'

type Props = {
  title: string
  description: string
  confirmLabel: string
  isPending?: boolean
  error?: Error | null
  onConfirm: () => void
  onCancel: () => void
}

/** Ouverte tant qu'elle est affichée. L'élément dialog gère le focus et la touche Échap. */
export function ConfirmDialog({ title, description, confirmLabel, isPending, error = null, onConfirm, onCancel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  // useLayoutEffect : le nettoyage doit s'exécuter avant le retrait de l'élément de la page.
  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    // La fermeture rend le focus à l'élément qui a ouvert la boîte de dialogue.
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault()
        if (!isPending) onCancel()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-line bg-page p-6 text-ink backdrop:bg-black/50"
    >
      <h2 id={titleId} className="text-xl font-semibold">
        {title}
      </h2>
      <p id={descriptionId} className="mt-3 mb-6 text-muted wrap-break-word">
        {description}
      </p>
      <ErrorMessage error={error} />
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" disabled={isPending} onClick={onCancel}>
          Annuler
        </Button>
        <Button variant="danger" disabled={isPending} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
