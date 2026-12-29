import { validated } from '../middlewares/validated';
import type { ContactService } from '../services/contact.service';
import { idParams } from '../validators/common.validator';
import { contactBody, messagesQuery, updateMessageBody } from '../validators/contact.validator';
import { paginated } from './paginated';

export function createContactController(contact: ContactService) {
  return {
    submit: validated({ body: contactBody }, async ({ body }, _req, res) => {
      await contact.submit(body);
      res.status(201).json({ data: { message: 'Message envoyé' } });
    }),
    list: validated({ query: messagesQuery }, async ({ query }, _req, res) => {
      res.json(paginated(await contact.list(query), query));
    }),
    updateStatus: validated({ params: idParams, body: updateMessageBody }, async ({ params, body }, _req, res) => {
      res.json({ data: await contact.updateStatus(params.id, body.status) });
    }),
    delete: validated({ params: idParams }, async ({ params }, _req, res) => {
      await contact.delete(params.id);
      res.status(204).end();
    }),
  };
}

export type ContactController = ReturnType<typeof createContactController>;
