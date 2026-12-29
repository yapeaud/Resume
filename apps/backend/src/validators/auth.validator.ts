import { z } from 'zod';
import { emailSchema } from './common.validator';

// La longueur maximale évite de faire hacher des entrées démesurées.
export const newPasswordSchema = z.string().min(12).max(128);

export const loginBody = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

export const changePasswordBody = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: newPasswordSchema,
});

export type LoginInput = z.infer<typeof loginBody>;
export type ChangePasswordInput = z.infer<typeof changePasswordBody>;
