/** État des listes (page et filtre), conservé dans l'adresse pour survivre à un rechargement. */

export function listUrl(path: string, page: number, status?: string): string {
  const params = new URLSearchParams()
  if (status) params.set('statut', status)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

/** Une adresse modifiée à la main (?page=abc) affiche la première page. */
export function readPage(params: URLSearchParams): number {
  const page = params.get('page') ?? ''
  return /^[1-9]\d{0,3}$/.test(page) ? Number(page) : 1
}

export function readStatus<T extends string>(params: URLSearchParams, labels: Record<T, string>): T | undefined {
  const status = params.get('statut') ?? ''
  return Object.hasOwn(labels, status) ? (status as T) : undefined
}
