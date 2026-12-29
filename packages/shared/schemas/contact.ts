import { z } from 'zod';
import { emailSchema, paginationQuery } from './common';

export const messageStatus = z.enum(['UNREAD', 'READ', 'ARCHIVED']);

export const contactBody = z.object({
  name: z.string().trim().min(1, 'Nom requis').max(100, '100 caractères maximum'),
  email: emailSchema,
  subject: z.string().trim().min(1, 'Sujet requis').max(150, '150 caractères maximum'),
  body: z.string().trim().min(10, 'Au moins 10 caractères').max(5_000, '5 000 caractères maximum'),
  // Champ piège, invisible dans le formulaire : seul un robot le remplit.
  website: z.string().max(500).optional(),
});

export const messagesQuery = paginationQuery.extend({ status: messageStatus.optional() });
export const updateMessageBody = z.strictObject({ status: messageStatus });

export type ContactInput = z.infer<typeof contactBody>;
export type MessagesQuery = z.infer<typeof messagesQuery>;
export type MessageStatus = z.infer<typeof messageStatus>;
