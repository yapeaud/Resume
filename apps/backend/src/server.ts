import 'dotenv/config';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { createLogger } from './config/logger';
import { createPrismaClient } from './config/prisma';
import { createDependencies } from './container';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const env = loadEnv(process.env);
const logger = createLogger(env.LOG_LEVEL);
const prisma = createPrismaClient(env.DATABASE_URL);
const app = createApp(env, logger, createDependencies(prisma));

const server = app.listen(env.PORT, (error) => {
  if (error) {
    logger.fatal({ err: error }, 'Démarrage impossible');
    process.exit(1);
  }
  logger.info(`API disponible sur http://localhost:${env.PORT}/api`);
});

function shutdown(signal: string) {
  logger.info(`${signal} reçu, arrêt en cours`);
  setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
