import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchSession, login, logout, sessionKey } from '../services/auth'

export const useSession = () => useQuery({ queryKey: sessionKey, queryFn: fetchSession })

export function useLogin() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: login,
    onSuccess: (user) => client.setQueryData(sessionKey, user),
  })
}

export function useLogout() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      client.setQueryData(sessionKey, null)
      // Aucune donnée privée ne doit rester en mémoire après la déconnexion.
      client.removeQueries({ queryKey: ['admin'] })
    },
  })
}
