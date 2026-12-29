import { z } from 'zod';
import { emailSchema } from './common';

// La longueur maximale évite de faire hacher des entrées démesurées.
export const newPasswordSchema = z
  .string()
  .min(12, 'Au moins 12 caractères')
  .max(128, '128 caractères maximum');

export const loginBody = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Mot de passe requis').max(128, '128 caractères maximum'),
});

export const changePasswordBody = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: newPasswordSchema,
});

export type LoginInput = z.infer<typeof loginBody>;
export type ChangePasswordInput = z.infer<typeof changePasswordBody>;
