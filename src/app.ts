import { randomUUID } from 'node:crypto';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { sql } from 'drizzle-orm';
import Fastify from 'fastify';
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import type { Env } from './config/env.js';
import type { Database } from './db/client.js';
import { registerHealthRoutes } from './modules/health/health.routes.js';
import { createHelloRepository } from './modules/hello/hello.repository.js';
import { registerHelloRoutes } from './modules/hello/hello.routes.js';
import { createHelloService } from './modules/hello/hello.service.js';
import { registerDocs } from './plugins/docs.js';
import { registerErrorHandler } from './plugins/error-handler.js';
import type { App } from './shared/http.js';

/** Raíz de composición: acá se conectan los módulos. No abre puertos, así se puede testear. */
export async function buildApp({ env, db }: { env: Env; db: Database }): Promise<App> {
  const app = Fastify({
    genReqId: () => randomUUID(),
    logger: {
      level: env.LOG_LEVEL,
      redact: ['req.headers.authorization', 'req.headers.cookie'],
      ...(env.NODE_ENV === 'development' && { transport: { target: 'pino-pretty' } }),
    },
  }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  registerErrorHandler(app);

  app.addHook('onRequest', (request, reply, done) => {
    reply.header('x-request-id', request.id);
    done();
  });

  await app.register(helmet);
  await app.register(cors, { origin: env.CORS_ORIGINS });
  await app.register(rateLimit, { max: env.RATE_LIMIT_MAX, timeWindow: '1 minute' });
  if (env.DOCS_ENABLED) await registerDocs(app);

  registerHealthRoutes(app, async () => {
    await db.execute(sql`select 1`);
  });
  registerHelloRoutes(app, createHelloService(createHelloRepository(db)));

  return app;
}
