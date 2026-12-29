import { Router, type RequestHandler } from 'express';
import type { AuthController } from '../controllers/auth.controller';
import type { ContactController } from '../controllers/contact.controller';
import type { HealthController } from '../controllers/health.controller';
import type { ProjectController } from '../controllers/project.controller';
import { createContactLimiter, createLoginLimiter } from '../middlewares/rate-limit';
import { createAdminRouter } from './admin.routes';

export type Controllers = {
  auth: AuthController;
  contact: ContactController;
  health: HealthController;
  project: ProjectController;
};

export function createApiRouter(controllers: Controllers, requireAuth: RequestHandler): Router {
  const { auth, contact, health, project } = controllers;
  const router = Router();

  router.get('/', health.live);
  router.get('/health/ready', health.ready);

  router.post('/auth/login', createLoginLimiter(), auth.login);
  router.post('/auth/logout', auth.logout);
  router.get('/auth/me', requireAuth, auth.me);
  router.put('/auth/password', requireAuth, auth.changePassword);

  router.get('/projects', project.listPublished);
  router.get('/projects/:slug', project.getPublished);
  router.post('/contact', createContactLimiter(), contact.submit);

  // Toute route ajoutée au routeur admin est protégée par défaut.
  router.use('/admin', requireAuth, createAdminRouter(controllers));

  return router;
}
