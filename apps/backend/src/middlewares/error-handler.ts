import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError, NotFoundError } from '../errors/app-error';

export const notFoundHandler: RequestHandler = () => {
  throw new NotFoundError('Route introuvable');
};

/** Traduit les erreurs de lecture du corps levées par express.json(). */
function fromBodyParser(error: unknown): AppError | undefined {
  if (!(error instanceof Error) || !('type' in error)) return undefined;
  if (error.type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'Le corps de la requête n\'est pas un JSON valide');
  }
  if (error.type === 'entity.too.large') {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', 'Le corps de la requête est trop volumineux');
  }
  return undefined;
}

// Express reconnaît un gestionnaire d'erreurs à ses quatre paramètres.
export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const known = error instanceof AppError ? error : fromBodyParser(error);
  if (!known) req.log.error({ err: error }, 'Erreur non gérée');

  const { status, code, message, details } =
    known ?? new AppError(500, 'INTERNAL_ERROR', 'Une erreur interne est survenue');
  res.status(status).json({ error: { code, message, details } });
};
