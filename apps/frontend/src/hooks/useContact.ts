import { useMutation } from '@tanstack/react-query'
import { sendMessage } from '../services/contact'

export const useSendMessage = () => useMutation({ mutationFn: sendMessage })
