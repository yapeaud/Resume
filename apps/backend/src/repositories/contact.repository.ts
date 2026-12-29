import type { Pagination } from '@portfolio/shared';
import type { ContactMessage, MessageStatus, PrismaClient } from '../../generated/prisma/client';
import { nullIfMissing } from './prisma-errors';
import type { Page } from './page';

export type NewMessage = Pick<ContactMessage, 'name' | 'email' | 'subject' | 'body'>;

export interface ContactRepository {
  create(message: NewMessage): Promise<void>;
  findPage(filter: { status?: MessageStatus }, pagination: Pagination): Promise<Page<ContactMessage>>;
  updateStatus(id: string, status: MessageStatus): Promise<ContactMessage | null>;
  delete(id: string): Promise<boolean>;
}

export class PrismaContactRepository implements ContactRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: NewMessage) {
    await this.prisma.contactMessage.create({ data });
  }

  async findPage(where: { status?: MessageStatus }, { page, pageSize }: Pagination) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.contactMessage.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.contactMessage.count({ where }),
    ]);
    return { items, total };
  }

  updateStatus(id: string, status: MessageStatus) {
    return nullIfMissing(this.prisma.contactMessage.update({ where: { id }, data: { status } }));
  }

  async delete(id: string) {
    const { count } = await this.prisma.contactMessage.deleteMany({ where: { id } });
    return count > 0;
  }
}
