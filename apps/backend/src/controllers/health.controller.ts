import type { RequestHandler } from 'express';
import { AppError } from '../errors/app-error';

export function createHealthController(checkDatabase: () => Promise<void>) {
  const live: RequestHandler = (_req, res) => {
    res.json({ data: { message: 'API disponible' } });
  };

  const ready: RequestHandler = async (req, res) => {
    try {
      await checkDatabase();
    } catch (error) {
      req.log.error({ err: error }, 'Base de données injoignable');
      throw new AppError(503, 'DATABASE_UNAVAILABLE', 'Base de données indisponible');
    }
    res.json({ data: { message: 'API et base de données disponibles' } });
  };

  return { live, ready };
}

export type HealthController = ReturnType<typeof createHealthController>;
