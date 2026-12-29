import 'dotenv/config';
import { execSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import pg from 'pg';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}

/**
 * Crée une base jetable sur le serveur de DATABASE_URL, y applique les migrations,
 * puis la supprime. La base de développement n'est jamais modifiée.
 */
export default async function setup(project: TestProject) {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL est requise');

  const name = `portfolio_test_${randomBytes(6).toString('hex')}`;
  const url = new URL(process.env.DATABASE_URL);
  url.pathname = `/${name}`;

  const execute = async (sql: string) => {
    const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      await client.query(sql);
    } finally {
      await client.end();
    }
  };
  const drop = async () => {
    // Pas de WITH (FORCE) : cette option échoue si l'autovacuum de PostgreSQL visite la base,
    // car seul un superutilisateur peut l'interrompre. On ne ferme que nos propres connexions.
    await execute(
      `SELECT pg_terminate_backend(pid) FROM pg_stat_activity
       WHERE datname = '${name}' AND usename = current_user`,
    );
    await execute(`DROP DATABASE IF EXISTS "${name}"`);
  };

  await execute(`CREATE DATABASE "${name}"`);
  try {
    execSync('npx prisma migrate deploy', {
      env: { ...process.env, DATABASE_URL: url.href },
      stdio: 'pipe',
    });
  } catch (error) {
    await drop();
    throw error;
  }

  project.provide('databaseUrl', url.href);
  return drop;
}
