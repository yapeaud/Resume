import type { RouteObject } from 'react-router-dom'
import { Spinner } from '../components/ui/Spinner'
import { PublicLayout } from '../layouts/PublicLayout'
import { RootLayout } from '../layouts/RootLayout'
import { AboutPage } from '../pages/public/AboutPage'
import { CrashPage } from '../pages/public/CrashPage'
import { HomePage } from '../pages/public/HomePage'
import { NotFoundPage } from '../pages/public/NotFoundPage'
import { ProjectsPage } from '../pages/public/ProjectsPage'
import { paths } from './paths'
import { RequireAuth } from './RequireAuth'

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <CrashPage />,
    hydrateFallbackElement: <Spinner />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: paths.home, element: <HomePage /> },
          { path: paths.about, element: <AboutPage /> },
          { path: paths.projects, element: <ProjectsPage /> },
          {
            path: paths.project(':slug'),
            // Chargée à la demande : elle seule a besoin du moteur Markdown.
            lazy: async () => ({ Component: (await import('../pages/public/ProjectPage')).ProjectPage }),
          },
          {
            path: paths.contact,
            // Chargée à la demande, avec les bibliothèques de formulaire et de validation.
            lazy: async () => ({ Component: (await import('../pages/public/ContactPage')).ContactPage }),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      // Les visiteurs ne téléchargent pas le code de l'espace administrateur.
      {
        path: paths.login,
        lazy: async () => ({ Component: (await import('../pages/admin/LoginPage')).LoginPage }),
      },
      {
        element: <RequireAuth />,
        children: [
          {
            lazy: async () => ({ Component: (await import('../layouts/AdminLayout')).AdminLayout }),
            children: [
              {
                path: paths.admin,
                lazy: async () => ({
                  Component: (await import('../pages/admin/DashboardPage')).DashboardPage,
                }),
              },
              {
                path: paths.adminProjects,
                lazy: async () => ({ Component: (await import('../pages/admin/AdminProjectsPage')).AdminProjectsPage }),
              },
              {
                path: paths.newProject,
                lazy: async () => ({ Component: (await import('../pages/admin/NewProjectPage')).NewProjectPage }),
              },
              {
                path: paths.editProject(':id'),
                lazy: async () => ({ Component: (await import('../pages/admin/EditProjectPage')).EditProjectPage }),
              },
              {
                path: paths.messages,
                lazy: async () => ({ Component: (await import('../pages/admin/MessagesPage')).MessagesPage }),
              },
            ],
          },
        ],
      },
    ],
  },
]
