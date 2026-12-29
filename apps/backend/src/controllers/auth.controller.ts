import type { CookieOptions, RequestHandler } from 'express';
import { currentSession, readSessionToken, SESSION_COOKIE } from '../middlewares/authenticate';
import { validated } from '../middlewares/validated';
import type { AuthService } from '../services/auth.service';
import { changePasswordBody, loginBody } from '../validators/auth.validator';

export function createAuthController(auth: AuthService, secureCookies: boolean) {
  const cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: secureCookies,
    sameSite: 'lax',
    path: '/api',
  };

  const me: RequestHandler = (_req, res) => {
    res.json({ data: currentSession(res).user });
  };

  const logout: RequestHandler = async (req, res) => {
    const token = readSessionToken(req);
    if (token) await auth.logout(token);
    res.clearCookie(SESSION_COOKIE, cookieOptions).status(204).end();
  };

  return {
    me,
    logout,
    login: validated({ body: loginBody }, async ({ body }, _req, res) => {
      const { token, expiresAt, user } = await auth.login(body);
      res.cookie(SESSION_COOKIE, token, { ...cookieOptions, expires: expiresAt }).json({ data: user });
    }),
    changePassword: validated({ body: changePasswordBody }, async ({ body }, _req, res) => {
      await auth.changePassword(currentSession(res), body);
      res.status(204).end();
    }),
  };
}

export type AuthController = ReturnType<typeof createAuthController>;
