import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../src/services/auth.service';
import { fakeHasher, InMemoryStore } from '../support/in-memory';

const credentials = { email: 'admin@example.com', password: 'mot-de-passe-long' };
const DAY = 24 * 60 * 60 * 1000;

describe('AuthService', () => {
  let store: InMemoryStore;
  let now: Date;
  let auth: AuthService;

  beforeEach(() => {
    store = new InMemoryStore();
    store.addUser(credentials.email, credentials.password);
    now = new Date('2027-01-01T00:00:00Z');
    auth = new AuthService(store.userRepository, store.sessionRepository, fakeHasher, () => now);
  });

  it('ne stocke jamais le jeton en clair', async () => {
    const { token } = await auth.login(credentials);
    expect(store.sessions).toHaveLength(1);
    expect(store.sessions[0]?.tokenHash).not.toContain(token);
    expect(await auth.authenticate(token)).toMatchObject({ user: { email: credentials.email } });
  });

  it('refuse une session expirée, puis la supprime à la connexion suivante', async () => {
    const { token } = await auth.login(credentials);
    now = new Date(now.getTime() + 7 * DAY);
    expect(await auth.authenticate(token)).toBeNull();
    await auth.login(credentials);
    expect(store.sessions).toHaveLength(1);
  });

  it('vérifie un hachage même si le compte n\'existe pas', async () => {
    const verify = vi.spyOn(fakeHasher, 'verify');
    await expect(auth.login({ ...credentials, email: 'inconnu@example.com' })).rejects.toThrow(
      'Identifiants incorrects',
    );
    expect(verify).toHaveBeenCalledOnce();
    verify.mockRestore();
  });
});
