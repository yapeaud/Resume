import type { Request, RequestHandler, Response } from 'express';
import type { AuthService, AuthenticatedSession } from '../services/auth.service';
import { UnauthorizedError } from '../errors/app-error';

export const SESSION_COOKIE = 'sid';

export function readSessionToken(req: Request): string | undefined {
  const token: unknown = req.cookies?.[SESSION_COOKIE];
  return typeof token === 'string' ? token : undefined;
}

/** Tout compte est administrateur : être authentifié suffit pour accéder à /admin. */
export function authenticate(auth: AuthService): RequestHandler {
  return async (req, res, next) => {
    const token = readSessionToken(req);
    const session = token && (await auth.authenticate(token));
    if (!session) throw new UnauthorizedError();
    res.locals.session = session;
    next();
  };
}

/** À n'utiliser que derrière le middleware authenticate. */
export function currentSession(res: Response): AuthenticatedSession {
  const session: AuthenticatedSession | undefined = res.locals.session;
  if (!session) throw new UnauthorizedError();
  return session;
}
