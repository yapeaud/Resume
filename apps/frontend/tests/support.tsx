import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '../src/routes/router'
import { http } from '../src/services/http'
import { createQueryClient } from '../src/services/query-client'

type Reply = { status?: number; body?: unknown }
type Handler = (config: InternalAxiosRequestConfig) => Reply

export const page = (data: unknown[], total = data.length) => ({
  body: { data, meta: { page: 1, pageSize: 9, total } },
})
export const failure = (status: number, message: string): Reply => ({
  status,
  body: { error: { code: 'ERROR', message } },
})

/** Remplace le réseau. Une requête non prévue échoue comme si le serveur était éteint. */
export function mockApi(handlers: Record<string, Handler>) {
  http.defaults.adapter = async (config) => {
    const handler = handlers[`${config.method?.toUpperCase()} ${config.url}`]
    if (!handler) throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config)
    const { status = 200, body } = handler(config)
    const response = { data: body, status, statusText: '', headers: {}, config }
    if (status >= 400) throw new AxiosError('Error', undefined, config, undefined, response)
    return response
  }
}

export function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <QueryClientProvider client={createQueryClient(0)}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { router, user: userEvent.setup() }
}
