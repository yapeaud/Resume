import { validated } from '../middlewares/validated';
import type { ProjectService } from '../services/project.service';
import { idParams } from '../validators/common.validator';
import {
  adminProjectsQuery,
  createProjectBody,
  publicProjectsQuery,
  slugParams,
  updateProjectBody,
} from '../validators/project.validator';
import { paginated } from './paginated';

export function createProjectController(projects: ProjectService) {
  return {
    listPublished: validated({ query: publicProjectsQuery }, async ({ query }, _req, res) => {
      res.json(paginated(await projects.listPublished(query), query));
    }),
    getPublished: validated({ params: slugParams }, async ({ params }, _req, res) => {
      res.json({ data: await projects.getPublished(params.slug) });
    }),
    list: validated({ query: adminProjectsQuery }, async ({ query }, _req, res) => {
      res.json(paginated(await projects.list(query), query));
    }),
    get: validated({ params: idParams }, async ({ params }, _req, res) => {
      res.json({ data: await projects.get(params.id) });
    }),
    create: validated({ body: createProjectBody }, async ({ body }, _req, res) => {
      res.status(201).json({ data: await projects.create(body) });
    }),
    update: validated({ params: idParams, body: updateProjectBody }, async ({ params, body }, _req, res) => {
      res.json({ data: await projects.update(params.id, body) });
    }),
    delete: validated({ params: idParams }, async ({ params }, _req, res) => {
      await projects.delete(params.id);
      res.status(204).end();
    }),
  };
}

export type ProjectController = ReturnType<typeof createProjectController>;
