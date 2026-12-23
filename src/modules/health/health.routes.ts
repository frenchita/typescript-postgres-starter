import { z } from 'zod';
import { errorResponseSchema, type App } from '../../shared/http.js';
import { AppError } from '../../shared/errors.js';

const healthSchema = z.object({ status: z.literal('ok') });

export function registerHealthRoutes(app: App, checkDatabase: () => Promise<void>): void {
  // Vivo: el proceso responde. No consulta la base para no reiniciar la app si la base cae.
  app.get(
    '/health/live',
    { config: { rateLimit: false }, schema: { tags: ['health'], response: { 200: healthSchema } } },
    () => ({ status: 'ok' as const }),
  );

  // Listo: además puede hablar con la base y recibir tráfico.
  app.get(
    '/health/ready',
    {
      config: { rateLimit: false },
      schema: { tags: ['health'], response: { 200: healthSchema, 503: errorResponseSchema } },
    },
    async (request) => {
      try {
        await checkDatabase();
      } catch (error) {
        request.log.warn({ err: error }, 'La base no responde');
        throw new AppError(503, 'DATABASE_UNAVAILABLE', 'La base de datos no responde.');
      }
      return { status: 'ok' as const };
    },
  );
}
