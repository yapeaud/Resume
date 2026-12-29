import type { ApiErrorBody } from '@portfolio/shared'
import axios from 'axios'

/** Erreur de l'API, dont le message peut être affiché à l'utilisateur. */
export class ApiError extends Error {
  /** Absent si le serveur n'a pas répondu. */
  readonly status: number | undefined

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function toApiError(error: unknown): unknown {
  if (!axios.isAxiosError<Partial<ApiErrorBody> | undefined>(error)) return error
  if (!error.response) {
    return new ApiError('Le serveur ne répond pas. Vérifiez votre connexion puis réessayez.')
  }
  // Un proxy ou un hébergeur peut renvoyer une erreur qui n'est pas au format de l'API.
  const message = error.response.data?.error?.message ?? 'Une erreur est survenue. Réessayez plus tard.'
  return new ApiError(message, error.response.status)
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 15_000,
})

http.interceptors.response.use(undefined, (error: unknown) => Promise.reject(toApiError(error)))

export const isStatus = (error: unknown, status: number) =>
  error instanceof ApiError && error.status === status
