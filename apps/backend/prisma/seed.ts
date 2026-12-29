import 'dotenv/config';
import { z } from 'zod';
import { loadEnv } from '../src/config/env';
import { createPrismaClient } from '../src/config/prisma';
import { argon2Hasher } from '../src/services/password-hasher';
import { newPasswordSchema } from '../src/validators/auth.validator';
import { emailSchema } from '../src/validators/common.validator';

const admin = z
  .object({ ADMIN_EMAIL: emailSchema, ADMIN_PASSWORD: newPasswordSchema })
  .safeParse(process.env);
if (!admin.success) {
  throw new Error(`Compte administrateur invalide :\n${z.prettifyError(admin.error)}`);
}

const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = admin.data;
const prisma = createPrismaClient(loadEnv(process.env).DATABASE_URL);
try {
  // Un compte existant n'est pas modifié : relancer le seed ne réinitialise pas son mot de passe.
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash: await argon2Hasher.hash(password) },
  });
  console.log('Compte administrateur prêt');
} finally {
  await prisma.$disconnect();
}
