import { Prisma } from '../../generated/prisma/client';

const hasCode = (error: unknown, code: string) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

export const isUniqueViolation = (error: unknown) => hasCode(error, 'P2002');

/** Renvoie null si l'enregistrement visé n'existe pas (P2025). */
export async function nullIfMissing<T>(operation: Promise<T>): Promise<T | null> {
  try {
    return await operation;
  } catch (error) {
    if (hasCode(error, 'P2025')) return null;
    throw error;
  }
}
