import type { ContactInput } from '@portfolio/shared'
import { http } from './http'

export async function sendMessage(message: ContactInput): Promise<void> {
  await http.post('/contact', message)
}
