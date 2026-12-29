import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  // Une origine n'a ni chemin ni « / » final : on normalise pour la comparer à l'en-tête Origin.
  FRONTEND_URL: z.url({ protocol: /^https?$/ }).transform((url) => new URL(url).origin),
  // Nombre de proxys de confiance devant l'API (nécessaire pour connaître l'IP réelle du client).
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    // Les valeurs reçues ne sont pas affichées : elles peuvent contenir des secrets.
    throw new Error(`Variables d'environnement invalides :\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
