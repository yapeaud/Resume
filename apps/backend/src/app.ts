import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Logger } from 'pino';
import { pinoHttp } from 'pino-http';
import type { Env } from './config/env';
import { createAuthController } from './controllers/auth.controller';
import { createContactController } from './controllers/contact.controller';
import { createHealthController } from './controllers/health.controller';
import { createProjectController } from './controllers/project.controller';
import { authenticate } from './middlewares/authenticate';
import { errorHandler, notFoundHandler } from './middlewares/error-handler';
import { createGlobalLimiter } from './middlewares/rate-limit';
import { verifyOrigin } from './middlewares/verify-origin';
import { createApiRouter } from './routes';
import type { AuthService } from './services/auth.service';
import type { ContactService } from './services/contact.service';
import type { ProjectService } from './services/project.service';

export type AppDependencies = {
  auth: AuthService;
  contact: ContactService;
  projects: ProjectService;
  checkDatabase: () => Promise<void>;
};

export type AppConfig = Pick<Env, 'NODE_ENV' | 'FRONTEND_URL' | 'TRUST_PROXY'>;

export function createApp(config: AppConfig, logger: Logger, deps: AppDependencies): Express {
  const app = express();
  app.set('trust proxy', config.TRUST_PROXY);

  app.use(pinoHttp({ logger }));
  app.use(helmet());
  app.use(cors({ origin: config.FRONTEND_URL, credentials: true }));
  app.use(createGlobalLimiter());
  app.use(verifyOrigin(config.FRONTEND_URL));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  const controllers = {
    auth: createAuthController(deps.auth, config.NODE_ENV === 'production'),
    contact: createContactController(deps.contact),
    health: createHealthController(deps.checkDatabase),
    project: createProjectController(deps.projects),
  };
  app.use('/api', createApiRouter(controllers, authenticate(deps.auth)));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
