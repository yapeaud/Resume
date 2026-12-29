import { describe, expect, it } from 'vitest';
import { loadEnv } from '../../src/config/env';

const valid = {
  DATABASE_URL: 'postgresql://user:s3cret@localhost:5432/db',
  FRONTEND_URL: 'http://localhost:5173/',
};

describe('loadEnv', () => {
  it('convertit le port et normalise l\'origine du frontend', () => {
    expect(loadEnv({ ...valid, PORT: '5000' })).toMatchObject({
      PORT: 5000,
      FRONTEND_URL: 'http://localhost:5173',
      NODE_ENV: 'development',
    });
  });

  it('refuse une configuration incomplète', () => {
    expect(() => loadEnv({ FRONTEND_URL: valid.FRONTEND_URL })).toThrow(/DATABASE_URL/);
  });

  it('n\'affiche pas les valeurs reçues dans l\'erreur', () => {
    const load = () => loadEnv({ ...valid, DATABASE_URL: 'mysql://user:s3cret@localhost/db' });
    expect(load).toThrow(/DATABASE_URL/);
    expect(load).not.toThrow(/s3cret/);
  });
});
