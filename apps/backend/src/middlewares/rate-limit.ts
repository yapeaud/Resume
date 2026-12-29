import type { RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { AppError } from '../errors/app-error';

const MINUTE = 60_000;

function createLimiter(windowMs: number, limit: number, skipSuccessfulRequests = false): RequestHandler {
  return rateLimit({
    windowMs,
    limit,
    skipSuccessfulRequests,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError(429, 'TOO_MANY_REQUESTS', 'Trop de requêtes, réessayez plus tard'));
    },
  });
}

export const createGlobalLimiter = () => createLimiter(15 * MINUTE, 300);
/** Seuls les échecs comptent : une connexion réussie ne consomme pas le quota. */
export const createLoginLimiter = () => createLimiter(15 * MINUTE, 10, true);
export const createContactLimiter = () => createLimiter(60 * MINUTE, 5);
