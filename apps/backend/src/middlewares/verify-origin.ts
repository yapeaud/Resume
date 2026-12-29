import type { RequestHandler } from 'express';
import { ForbiddenError } from '../errors/app-error';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Protection CSRF, en complément de SameSite=Lax. Les navigateurs envoient toujours
 * Origin sur une écriture intersite ; son absence indique un client hors navigateur.
 */
export function verifyOrigin(allowedOrigin: string): RequestHandler {
  return (req, _res, next) => {
    const origin = req.get('origin');
    if (!SAFE_METHODS.has(req.method) && origin !== undefined && origin !== allowedOrigin) {
      throw new ForbiddenError('Origine non autorisée');
    }
    next();
  };
}
