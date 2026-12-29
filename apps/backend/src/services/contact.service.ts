import type { ContactMessage } from '../../generated/prisma/client';
import { NotFoundError } from '../errors/app-error';
import type { ContactRepository } from '../repositories/contact.repository';
import type { Page } from '../validators/common.validator';
import type { ContactInput, MessagesQuery, MessageStatus } from '../validators/contact.validator';

export class ContactService {
  constructor(private readonly messages: ContactRepository) {}

  async submit({ website, ...message }: ContactInput): Promise<void> {
    // Un robot reçoit la même réponse qu'un humain, pour ne pas l'aider à s'adapter.
    if (website) return;
    await this.messages.create(message);
  }

  list({ status, ...pagination }: MessagesQuery): Promise<Page<ContactMessage>> {
    return this.messages.findPage({ status }, pagination);
  }

  async updateStatus(id: string, status: MessageStatus): Promise<ContactMessage> {
    const message = await this.messages.updateStatus(id, status);
    if (!message) throw new NotFoundError('Message introuvable');
    return message;
  }

  async delete(id: string): Promise<void> {
    if (!(await this.messages.delete(id))) throw new NotFoundError('Message introuvable');
  }
}
