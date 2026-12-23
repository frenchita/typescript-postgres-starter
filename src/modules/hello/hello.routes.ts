import { errorResponseSchema, type App } from '../../shared/http.js';
import { paginationQuerySchema } from '../../shared/pagination.js';
import { createHelloSchema, helloPageSchema, helloSchema } from './hello.schemas.js';
import type { HelloService } from './hello.service.js';

export function registerHelloRoutes(app: App, service: HelloService): void {
  app.get(
    '/v1/hello',
    {
      schema: {
        tags: ['hello'],
        summary: 'Lista los últimos mensajes, del más nuevo al más viejo',
        querystring: paginationQuerySchema,
        response: { 200: helloPageSchema, 400: errorResponseSchema },
      },
    },
    (request) => service.list(request.query),
  );

  app.post(
    '/v1/hello',
    {
      schema: {
        tags: ['hello'],
        summary: 'Crea un mensaje',
        body: createHelloSchema,
        response: { 201: helloSchema, 400: errorResponseSchema },
      },
    },
    async (request, reply) => reply.status(201).send(await service.create(request.body)),
  );
}
