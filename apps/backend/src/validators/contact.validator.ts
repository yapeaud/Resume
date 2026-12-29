import { z } from 'zod';
import { emailSchema, paginationQuery } from './common.validator';

export const messageStatus = z.enum(['UNREAD', 'READ', 'ARCHIVED']);

export const contactBody = z.object({
  name: z.string().trim().min(1).max(100),
  email: emailSchema,
  subject: z.string().trim().min(1).max(150),
  body: z.string().trim().min(10).max(5_000),
  // Champ piège, invisible dans le formulaire : seul un robot le remplit.
  website: z.string().max(500).optional(),
});

export const messagesQuery = paginationQuery.extend({ status: messageStatus.optional() });
export const updateMessageBody = z.strictObject({ status: messageStatus });

export type ContactInput = z.infer<typeof contactBody>;
export type MessagesQuery = z.infer<typeof messagesQuery>;
export type MessageStatus = z.infer<typeof messageStatus>;
