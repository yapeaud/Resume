import type { MessageStatus, PageResponse, ReceivedMessage } from '@portfolio/shared'
import { http } from './http'

export type MessageListParams = { page: number; pageSize: number; status?: MessageStatus }

export async function fetchMessages(params: MessageListParams): Promise<PageResponse<ReceivedMessage>> {
  return (await http.get<PageResponse<ReceivedMessage>>('/admin/messages', { params })).data
}

export async function updateMessageStatus(id: string, status: MessageStatus): Promise<void> {
  await http.patch(`/admin/messages/${id}`, { status })
}

export async function deleteMessage(id: string): Promise<void> {
  await http.delete(`/admin/messages/${id}`)
}
