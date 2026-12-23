import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { jsonSchemaTransform } from 'fastify-type-provider-zod';
import type { App } from '../shared/http.js';

export async function registerDocs(app: App): Promise<void> {
  await app.register(swagger, {
    openapi: { info: { title: 'TypeScript Postgres Starter', version: '1.0.0' } },
    transform: jsonSchemaTransform,
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });
}
