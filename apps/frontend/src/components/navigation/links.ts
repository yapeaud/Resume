import { paths } from '../../routes/paths'

export type NavItem = { to: string; label: string; end?: boolean }

export const publicLinks: NavItem[] = [
  { to: paths.home, label: 'Accueil', end: true },
  { to: paths.about, label: 'À propos' },
  { to: paths.projects, label: 'Projets' },
  { to: paths.contact, label: 'Contact' },
]

export const adminLinks: NavItem[] = [
  { to: paths.admin, label: 'Tableau de bord', end: true },
  { to: paths.adminProjects, label: 'Projets' },
  { to: paths.messages, label: 'Messages' },
  { to: paths.home, label: 'Voir le site', end: true },
]
