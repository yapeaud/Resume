import { Router } from 'express';
import type { Controllers } from './index';

export function createAdminRouter({ contact, project }: Pick<Controllers, 'contact' | 'project'>): Router {
  const router = Router();

  router.route('/projects').get(project.list).post(project.create);
  router.route('/projects/:id').get(project.get).patch(project.update).delete(project.delete);

  router.get('/messages', contact.list);
  router.route('/messages/:id').patch(contact.updateStatus).delete(contact.delete);

  return router;
}
