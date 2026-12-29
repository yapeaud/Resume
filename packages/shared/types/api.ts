/** Formats des réponses de l'API, utilisés par le backend et le frontend. */

import type { MessageStatus } from '../schemas/contact';
import type { ProjectStatus } from '../schemas/project';

export type ErrorDetail = { path: string; message: string };
export type ApiErrorBody = { error: { code: string; message: string; details?: ErrorDetail[] } };

export type DataResponse<T> = { data: T };
export type PageMeta = { page: number; pageSize: number; total: number };
export type PageResponse<T> = { data: T[]; meta: PageMeta };

export type PublicUser = { id: string; email: string };

/** Les dates sont des objets Date côté serveur et des chaînes ISO une fois en JSON. */
export type PublicProjectSummary<TDate = string> = {
  title: string;
  slug: string;
  summary: string;
  featured: boolean;
  repoUrl: string | null;
  demoUrl: string | null;
  publishedAt: TDate | null;
};
export type PublicProject<TDate = string> = PublicProjectSummary<TDate> & { content: string };

export type AdminProject<TDate = string> = PublicProject<TDate> & {
  id: string;
  status: ProjectStatus;
  position: number;
  createdAt: TDate;
  updatedAt: TDate;
};

export type ReceivedMessage<TDate = string> = {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: MessageStatus;
  createdAt: TDate;
};
