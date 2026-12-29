import type { AdminProject, ReceivedMessage } from '@portfolio/shared'
import { screen, waitFor, within } from '@testing-library/react'
import { beforeEach, expect, it } from 'vitest'
import { failure, mockApi, page, renderApp } from './support'

const project: AdminProject = {
  id: 'p1',
  title: 'Mon projet',
  slug: 'mon-projet',
  summary: 'Résumé',
  content: 'Contenu',
  status: 'DRAFT',
  featured: false,
  position: 3,
  repoUrl: null,
  demoUrl: 'https://demo.example.com',
  publishedAt: null,
  createdAt: '2027-01-15T12:00:00.000Z',
  updatedAt: '2027-01-15T12:00:00.000Z',
}
const message: ReceivedMessage = {
  id: 'm1',
  name: 'Alex',
  email: 'alex@example.com',
  subject: 'Une question & plus',
  body: 'Bonjour',
  status: 'UNREAD',
  createdAt: '2027-01-15T12:00:00.000Z',
}

let projects: AdminProject[]
let messages: ReceivedMessage[]
let requests: { call: string; body: unknown }[]
let handlers: Parameters<typeof mockApi>[0]

const byStatus = <T extends { status: string }>(items: T[], status?: string) =>
  page(items.filter((item) => !status || item.status === status))

beforeEach(() => {
  projects = [{ ...project }]
  messages = [{ ...message }]
  requests = []
  const record = (call: string, data?: string) => {
    const body = data ? JSON.parse(data) : undefined
    requests.push({ call, body })
    return body
  }
  handlers = {
    'GET /auth/me': () => ({ body: { data: { id: '1', email: 'admin@example.com' } } }),
    'GET /admin/projects': ({ params }) => byStatus(projects, params.status),
    'GET /admin/projects/p1': () => ({ body: { data: projects[0] } }),
    'POST /admin/projects': ({ data }) => {
      projects.push({ ...project, ...record('create', data), id: 'p2' })
      return { status: 201 }
    },
    'PATCH /admin/projects/p1': ({ data }) => {
      Object.assign(projects[0]!, record('update', data))
      return {}
    },
    'DELETE /admin/projects/p1': () => {
      record('delete')
      projects = []
      return { status: 204 }
    },
    'GET /admin/messages': ({ params }) => byStatus(messages, params.status),
    'PATCH /admin/messages/m1': ({ data }) => {
      Object.assign(messages[0]!, record('message', data))
      return {}
    },
    'DELETE /admin/messages/m1': () => {
      messages = []
      return { status: 204 }
    },
  }
  mockApi(handlers)
})

it('crée un projet, sans envoyer les champs facultatifs laissés vides', async () => {
  const { user, router } = renderApp('/admin/projets/nouveau')
  await user.click(await screen.findByRole('button', { name: 'Enregistrer' }))
  await screen.findByText('Titre requis')
  expect(requests).toEqual([])

  await user.type(screen.getByLabelText('Titre'), 'Nouveau')
  await user.type(screen.getByLabelText('Résumé'), 'Court')
  await user.selectOptions(screen.getByLabelText('Statut'), 'Publié')
  await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

  await screen.findByRole('link', { name: 'Nouveau' })
  expect(router.state.location.pathname).toBe('/admin/projets')
  expect(requests).toEqual([
    {
      call: 'create',
      body: {
        title: 'Nouveau',
        summary: 'Court',
        content: '',
        status: 'PUBLISHED',
        featured: false,
        position: 0,
        repoUrl: null,
        demoUrl: null,
      },
    },
  ])
})

it('refuse les valeurs invalides à la modification', async () => {
  const { user } = renderApp('/admin/projets/p1')
  await user.clear(await screen.findByLabelText('Adresse de la page'))
  await user.clear(screen.getByLabelText('Position'))
  await user.type(screen.getByLabelText('Lien du code'), 'javascript:alert(1)')
  await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

  await screen.findByText('Minuscules, chiffres et tirets uniquement')
  await screen.findByText('Nombre requis')
  await screen.findByText(/Adresse web invalide/)
  expect(requests).toEqual([])
})

it('modifie un projet, efface un lien, puis rouvre la version à jour', async () => {
  const { user } = renderApp('/admin/projets/p1')
  const title = await screen.findByLabelText('Titre')
  await user.clear(title)
  await user.type(title, 'Titre modifié')
  await user.clear(screen.getByLabelText('Lien de la démo'))
  await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

  await user.click(await screen.findByRole('link', { name: 'Titre modifié' }))
  expect((await screen.findByLabelText<HTMLInputElement>('Titre')).value).toBe('Titre modifié')
  expect(requests[0]?.body).toMatchObject({ title: 'Titre modifié', demoUrl: null, slug: 'mon-projet' })
})

it('garde la saisie si l\'enregistrement échoue', async () => {
  mockApi({ ...handlers, 'PATCH /admin/projects/p1': () => failure(409, 'Ce slug est déjà utilisé') })
  const { user } = renderApp('/admin/projets/p1')
  await user.type(await screen.findByLabelText('Titre'), ' bis')
  await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
  expect((await screen.findByRole('alert')).textContent).toBe('Ce slug est déjà utilisé')
  expect(screen.getByLabelText<HTMLInputElement>('Titre').value).toBe('Mon projet bis')
})

it('avertit avant de quitter un formulaire modifié', async () => {
  const { user, router } = renderApp('/admin/projets/p1')
  await user.type(await screen.findByLabelText('Titre'), ' bis')
  await user.click(screen.getByRole('link', { name: 'Annuler' }))

  const dialog = await screen.findByRole('dialog', { name: 'Quitter sans enregistrer ?' })
  await user.click(within(dialog).getByRole('button', { name: 'Annuler' }))
  expect(router.state.location.pathname).toBe('/admin/projets/p1')
  expect(screen.getByLabelText<HTMLInputElement>('Titre').value).toBe('Mon projet bis')

  await user.click(screen.getByRole('link', { name: 'Annuler' }))
  await user.click(await screen.findByRole('button', { name: 'Quitter sans enregistrer' }))
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/projets'))
})

it('publie en un clic et ne supprime qu\'après confirmation', async () => {
  const { user } = renderApp('/admin/projets')
  await user.click(await screen.findByRole('button', { name: 'Publier « Mon projet »' }))
  await screen.findByRole('button', { name: 'Dépublier « Mon projet »' })
  expect(requests).toEqual([{ call: 'update', body: { status: 'PUBLISHED' } }])

  const remove = screen.getByRole('button', { name: 'Supprimer « Mon projet »' })
  await user.click(remove)
  await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Annuler' }))
  expect(requests).toHaveLength(1)

  await user.click(remove)
  await user.click(await screen.findByRole('button', { name: 'Supprimer définitivement' }))
  await screen.findByText('Aucun projet à afficher.')
  expect(requests[1]?.call).toBe('delete')
})

it('filtre les messages et retire de la liste ceux qui changent de statut', async () => {
  const { user, router } = renderApp('/admin/messages')
  await user.click(await screen.findByRole('link', { name: 'Non lu' }))
  expect(router.state.location.search).toBe('?statut=UNREAD')
  const reply = await screen.findByRole('link', { name: 'Répondre' })
  expect(reply.getAttribute('href')).toBe('mailto:alex%40example.com?subject=Re%3A%20Une%20question%20%26%20plus')

  await user.click(screen.getByRole('button', { name: 'Marquer comme lu' }))
  await screen.findByText('Aucun message à afficher.')

  await user.click(screen.getByRole('link', { name: 'Lu' }))
  await user.click(await screen.findByRole('button', { name: 'Archiver' }))
  await screen.findByText('Aucun message à afficher.')
  expect(messages[0]?.status).toBe('ARCHIVED')
})

it('supprime un message après confirmation', async () => {
  const { user } = renderApp('/admin/messages')
  await user.click(await screen.findByRole('button', { name: /^Supprimer/ }))
  await user.click(await screen.findByRole('button', { name: 'Supprimer définitivement' }))
  await screen.findByText('Aucun message à afficher.')
})
