import { screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, it } from 'vitest'
import { failure, mockApi, page, renderApp } from './support'

const admin = { id: '1', email: 'admin@example.com' }
let connected: boolean

const guarded = (total: number) => () => (connected ? page([], total) : failure(401, 'Authentification requise'))

beforeEach(() => {
  connected = false
  mockApi({
    'GET /auth/me': () => (connected ? { body: { data: admin } } : failure(401, 'Authentification requise')),
    'POST /auth/login': ({ data }) => {
      if (JSON.parse(data).password !== 'bon-mot-de-passe') return failure(401, 'Identifiants incorrects')
      connected = true
      return { body: { data: admin } }
    },
    'POST /auth/logout': () => {
      connected = false
      return { status: 204 }
    },
    'GET /admin/projects': guarded(4),
    'GET /admin/messages': guarded(7),
  })
})

it('exige une connexion, puis affiche le tableau de bord et permet de se déconnecter', async () => {
  const { user, router } = renderApp('/admin')
  await screen.findByRole('heading', { name: 'Connexion' })
  expect(router.state.location.pathname).toBe('/admin/connexion')

  await user.type(screen.getByLabelText('Email'), admin.email)
  await user.type(screen.getByLabelText('Mot de passe'), 'faux')
  await user.click(screen.getByRole('button', { name: 'Se connecter' }))
  expect((await screen.findByRole('alert')).textContent).toBe('Identifiants incorrects')

  await user.clear(screen.getByLabelText('Mot de passe'))
  await user.type(screen.getByLabelText('Mot de passe'), 'bon-mot-de-passe')
  await user.click(screen.getByRole('button', { name: 'Se connecter' }))
  await screen.findByRole('heading', { name: 'Tableau de bord' })
  expect((await screen.findByText('Messages non lus')).closest('dt')?.nextElementSibling?.textContent).toBe('7')

  await user.click(screen.getAllByRole('button', { name: 'Se déconnecter' })[0]!)
  await screen.findByRole('heading', { name: 'Connexion' })
})

it('n\'affiche pas la connexion à un administrateur déjà connecté', async () => {
  connected = true
  const { router } = renderApp('/admin/connexion')
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin'))
})

it('renvoie vers la connexion si la session expire', async () => {
  // La session est valide au chargement, puis l'API refuse les données.
  connected = true
  mockApi({
    'GET /auth/me': () => ({ body: { data: admin } }),
    'GET /admin/projects': () => failure(401, 'Authentification requise'),
    'GET /admin/messages': () => failure(401, 'Authentification requise'),
  })
  const { router } = renderApp('/admin')
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/connexion'))
})

it('distingue une panne du serveur d\'une absence de session', async () => {
  mockApi({ 'GET /auth/me': () => failure(500, 'Une erreur interne est survenue') })
  const { router } = renderApp('/admin')
  await screen.findByRole('button', { name: 'Réessayer' })
  expect(router.state.location.pathname).toBe('/admin')
})
