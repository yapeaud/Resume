import type { ErrorDetail } from '@portfolio/shared';
import type { Request, RequestHandler, Response } from 'express';
import type { z } from 'zod';
import { ValidationError } from '../errors/app-error';

type Schemas = { body?: z.ZodType; params?: z.ZodType; query?: z.ZodType };
type Input<S extends Schemas> = {
  [K in keyof S]: S[K] extends z.ZodType ? z.output<S[K]> : never;
};

/**
 * Valide la requête puis appelle le handler avec des données typées.
 * Le handler ne lit jamais req.body, req.params ou req.query directement.
 */
export function validated<S extends Schemas>(
  schemas: S,
  handler: (input: Input<S>, req: Request, res: Response) => Promise<void>,
): RequestHandler {
  return async (req, res) => {
    const input: Record<string, unknown> = {};
    const details: ErrorDetail[] = [];

    for (const source of ['params', 'query', 'body'] as const) {
      const schema = schemas[source];
      if (!schema) continue;
      const result = schema.safeParse(req[source]);
      if (result.success) {
        input[source] = result.data;
      } else {
        for (const issue of result.error.issues) {
          details.push({ path: [source, ...issue.path].join('.'), message: issue.message });
        }
      }
    }

    if (details.length > 0) throw new ValidationError(details);
    await handler(input as Input<S>, req, res);
  };
}
