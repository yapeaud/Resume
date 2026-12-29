import type { DataResponse, LoginInput, PublicUser } from '@portfolio/shared'
import { http, isStatus } from './http'

export const sessionKey = ['session'] as const

/** Renvoie null si personne n'est connecté. */
export async function fetchSession(): Promise<PublicUser | null> {
  try {
    return (await http.get<DataResponse<PublicUser>>('/auth/me')).data.data
  } catch (error) {
    if (isStatus(error, 401)) return null
    throw error
  }
}

export async function login(credentials: LoginInput): Promise<PublicUser> {
  return (await http.post<DataResponse<PublicUser>>('/auth/login', credentials)).data.data
}

export async function logout(): Promise<void> {
  await http.post('/auth/logout')
}
