export const paths = {
  home: '/',
  about: '/a-propos',
  projects: '/projets',
  project: (slug: string) => `/projets/${slug}`,
  contact: '/contact',
  admin: '/admin',
  adminProjects: '/admin/projets',
  newProject: '/admin/projets/nouveau',
  editProject: (id: string) => `/admin/projets/${id}`,
  messages: '/admin/messages',
  login: '/admin/connexion',
}
