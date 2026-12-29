import { ApiError } from '../../services/http'

const messageOf = (error: Error) =>
  error instanceof ApiError ? error.message : 'Une erreur inattendue est survenue.'

export function ErrorMessage({ error }: { error: Error | null }) {
  if (!error) return null
  return (
    <p role="alert" className="rounded-lg border border-danger px-4 py-3 text-danger">
      {messageOf(error)}
    </p>
  )
}
