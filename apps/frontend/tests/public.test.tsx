import { screen, waitFor, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { failure, mockApi, page, renderApp } from './support'

const project = {
  title: 'Mon projet',
  slug: 'mon-projet',
  summary: 'Résumé',
  featured: true,
  repoUrl: null,
  demoUrl: 'https://demo.example.com',
  publishedAt: '2027-01-15T12:00:00.000Z',
}

it('navigue avec le menu mobile, qui se ferme avec Échap ou après un clic', async () => {
  mockApi({ 'GET /projects': () => page([]) })
  const { user, router } = renderApp('/')
  const button = await screen.findByRole('button', { name: 'Ouvrir le menu' })

  await user.click(button)
  expect(button.getAttribute('aria-expanded')).toBe('true')
  await user.keyboard('{Escape}')
  expect(button.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(button)

  await user.click(button)
  const menu = screen.getByRole('navigation', { name: 'Navigation mobile' })
  await user.click(within(menu).getByRole('link', { name: 'À propos' }))
  await screen.findByRole('heading', { level: 1, name: 'À propos' })
  expect(router.state.location.pathname).toBe('/a-propos')
  expect(document.title).toMatch(/^À propos/)
  expect(screen.getByRole('button', { name: 'Ouvrir le menu' }).getAttribute('aria-expanded')).toBe('false')
})

it('affiche une page introuvable pour une adresse inconnue', async () => {
  renderApp('/nimporte-quoi')
  await screen.findByRole('heading', { name: 'Page introuvable' })
})

it('pagine les projets et ignore un numéro de page invalide', async () => {
  const requested: unknown[] = []
  mockApi({
    'GET /projects': ({ params }) => {
      requested.push(params.page)
      return { body: { data: [project], meta: { page: params.page, pageSize: 9, total: 10 } } }
    },
  })
  const { user } = renderApp('/projets?page=abc')
  await user.click(await screen.findByRole('link', { name: 'Suivant' }))
  await screen.findByText('Page 2 sur 2')
  expect(requested).toEqual([1, 2])
})

it('propose de réessayer quand l\'API ne répond pas', async () => {
  mockApi({})
  const { user } = renderApp('/projets')
  expect((await screen.findByRole('alert')).textContent).toMatch(/ne répond pas/)

  mockApi({ 'GET /projects': () => page([project]) })
  await user.click(screen.getByRole('button', { name: 'Réessayer' }))
  await screen.findByRole('link', { name: 'Mon projet' })
})

it('affiche le Markdown d\'un projet sans interpréter le HTML', async () => {
  const content = '# Contexte\n\nDu **texte**\n\n<img src="x" onerror="alert(1)">\n\n[lien](javascript:alert(1))'
  mockApi({ 'GET /projects/mon-projet': () => ({ body: { data: { ...project, content } } }) })
  renderApp('/projets/mon-projet')

  await screen.findByRole('heading', { level: 2, name: 'Contexte' })
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  expect(screen.getByText('texte').tagName).toBe('STRONG')
  expect(document.querySelector('main img')).toBeNull()
  expect(document.querySelector('[href^="javascript"]')).toBeNull()
  expect(screen.queryByText(/Voir le code/)).toBeNull()
})

it('signale un projet inexistant', async () => {
  mockApi({ 'GET /projects/inconnu': () => failure(404, 'Projet introuvable') })
  renderApp('/projets/inconnu')
  await screen.findByRole('heading', { name: 'Page introuvable' })
})

it('valide puis envoie le formulaire de contact, sans perdre la saisie en cas d\'erreur', async () => {
  const send = vi.fn()
  mockApi({ 'POST /contact': () => failure(429, 'Trop de requêtes, réessayez plus tard') })
  const { user } = renderApp('/contact')

  await user.click(await screen.findByRole('button', { name: 'Envoyer' }))
  await screen.findByText('Nom requis')
  const email = screen.getByLabelText('Email')
  expect(email.getAttribute('aria-invalid')).toBe('true')
  expect(document.getElementById(email.getAttribute('aria-describedby')!)?.textContent).toBe(
    'Adresse email invalide',
  )

  await user.type(screen.getByLabelText('Nom'), 'Alex')
  await user.type(email, 'alex@example.com')
  await user.type(screen.getByLabelText('Sujet'), 'Bonjour')
  await user.type(screen.getByLabelText('Message'), 'Un message assez long.')
  await user.click(screen.getByRole('button', { name: 'Envoyer' }))
  expect((await screen.findByRole('alert')).textContent).toMatch(/Trop de requêtes/)

  mockApi({
    'POST /contact': ({ data }) => {
      send(JSON.parse(data))
      return { status: 201 }
    },
  })
  await user.click(screen.getByRole('button', { name: 'Envoyer' }))
  await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/bien été envoyé/))
  expect(send).toHaveBeenCalledExactlyOnceWith({
    name: 'Alex',
    email: 'alex@example.com',
    subject: 'Bonjour',
    body: 'Un message assez long.',
    website: '',
  })
})
