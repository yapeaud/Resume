import { createHash, randomBytes } from 'node:crypto';
import { UnauthorizedError, ValidationError } from '../errors/app-error';
import type { SessionRepository } from '../repositories/session.repository';
import type { UserRepository } from '../repositories/user.repository';
import type { ChangePasswordInput, LoginInput } from '../validators/auth.validator';
import type { PasswordHasher } from './password-hasher';

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export type PublicUser = { id: string; email: string };
export type AuthenticatedSession = { id: string; user: PublicUser };
export type LoginResult = { token: string; expiresAt: Date; user: PublicUser };

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export class AuthService {
  private decoyHash?: Promise<string>;

  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly hasher: PasswordHasher,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async login({ email, password }: LoginInput): Promise<LoginResult> {
    const user = await this.users.findByEmail(email);
    // Un hachage est vérifié même si le compte n'existe pas : sinon, le temps
    // de réponse révélerait quelles adresses sont enregistrées.
    const passwordHash = user?.passwordHash ?? (await this.getDecoyHash());
    const passwordMatches = await this.hasher.verify(passwordHash, password);
    if (!user || !passwordMatches) throw new UnauthorizedError('Identifiants incorrects');

    const now = this.now();
    await this.sessions.deleteExpired(now);

    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS);
    await this.sessions.create({ tokenHash: hashToken(token), userId: user.id, expiresAt });
    return { token, expiresAt, user: { id: user.id, email: user.email } };
  }

  async authenticate(token: string): Promise<AuthenticatedSession | null> {
    const session = await this.sessions.findByTokenHash(hashToken(token));
    if (!session || session.expiresAt <= this.now()) return null;
    return { id: session.id, user: { id: session.user.id, email: session.user.email } };
  }

  async logout(token: string): Promise<void> {
    await this.sessions.deleteByTokenHash(hashToken(token));
  }

  async changePassword(session: AuthenticatedSession, input: ChangePasswordInput): Promise<void> {
    const user = await this.users.findById(session.user.id);
    if (!user) throw new UnauthorizedError();
    if (!(await this.hasher.verify(user.passwordHash, input.currentPassword))) {
      throw new ValidationError([
        { path: 'body.currentPassword', message: 'Mot de passe actuel incorrect' },
      ]);
    }
    await this.users.updatePassword(user.id, await this.hasher.hash(input.newPassword), session.id);
  }

  private getDecoyHash(): Promise<string> {
    this.decoyHash ??= this.hasher.hash(randomBytes(16).toString('hex'));
    return this.decoyHash;
  }
}
