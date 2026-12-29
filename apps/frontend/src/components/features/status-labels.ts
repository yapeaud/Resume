import type { MessageStatus, ProjectStatus } from '@portfolio/shared'

export const projectStatusLabels: Record<ProjectStatus, string> = {
  DRAFT: 'Brouillon',
  PUBLISHED: 'Publié',
  ARCHIVED: 'Archivé',
}

export const messageStatusLabels: Record<MessageStatus, string> = {
  UNREAD: 'Non lu',
  READ: 'Lu',
  ARCHIVED: 'Archivé',
}
