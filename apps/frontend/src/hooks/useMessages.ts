import type { MessageStatus } from '@portfolio/shared'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { deleteMessage, fetchMessages, updateMessageStatus, type MessageListParams } from '../services/admin-messages'
import { useAdminMutation } from './useAdminMutation'

export const useMessages = (params: MessageListParams) =>
  useQuery({
    queryKey: ['admin', 'messages', params],
    queryFn: () => fetchMessages(params),
    placeholderData: keepPreviousData,
    staleTime: 0,
  })

export const useUpdateMessageStatus = (id: string) =>
  useAdminMutation((status: MessageStatus) => updateMessageStatus(id, status))

export const useDeleteMessage = (id: string) => useAdminMutation<void>(() => deleteMessage(id))
