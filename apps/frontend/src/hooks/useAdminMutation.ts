import { useMutation, useQueryClient } from '@tanstack/react-query'

/**
 * Écriture depuis l'espace admin. Les listes, les compteurs et le site public sont
 * rechargés avant la fin de la mutation, pour ne jamais afficher un état dépassé.
 */
export function useAdminMutation<TInput>(mutationFn: (input: TInput) => Promise<void>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: ['admin'] }),
        client.invalidateQueries({ queryKey: ['projects'] }),
      ]),
  })
}
