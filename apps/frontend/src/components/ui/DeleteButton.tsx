import type { UseMutationResult } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from './Button'
import { ConfirmDialog } from './ConfirmDialog'

type Props = { title: string; itemName: string; mutation: UseMutationResult<unknown, Error, void> }

export function DeleteButton({ title, itemName, mutation }: Props) {
  const [isConfirming, setIsConfirming] = useState(false)

  function cancel() {
    mutation.reset()
    setIsConfirming(false)
  }

  return (
    <>
      <Button variant="danger" aria-label={`Supprimer « ${itemName} »`} onClick={() => setIsConfirming(true)}>
        Supprimer
      </Button>
      {isConfirming && (
        <ConfirmDialog
          title={title}
          description={`« ${itemName} » sera supprimé définitivement.`}
          confirmLabel="Supprimer définitivement"
          isPending={mutation.isPending}
          error={mutation.error}
          onConfirm={() => mutation.mutate(undefined, { onSuccess: () => setIsConfirming(false) })}
          onCancel={cancel}
        />
      )}
    </>
  )
}
