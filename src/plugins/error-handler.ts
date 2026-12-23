import type { FastifyError } from 'fastify';
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod';
import { AppError } from '../shared/errors.js';
import type { App } from '../shared/http.js';

/** Un único formato de error para toda la API. Los errores inesperados no filtran detalles. */
export function registerErrorHandler(app: App): void {
  app.setNotFoundHandler((request, reply) =>
    reply.status(404).send({
      error: { code: 'NOT_FOUND', message: 'La ruta no existe.', requestId: request.id },
    }),
  );

  app.setErrorHandler<FastifyError>((error, request, reply) => {
    const requestId = request.id;

    if (hasZodFastifySchemaValidationErrors(error)) {
      const details = error.validation.map((issue) => ({
        path: `${error.validationContext ?? 'request'}${issue.instancePath}`,
        message: issue.message ?? 'Valor inválido',
      }));
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'La petición no es válida.',
          requestId,
          details,
        },
      });
    }

    if (error instanceof AppError) {
      return reply
        .status(error.statusCode)
        .send({ error: { code: error.code, message: error.message, requestId } });
    }

    if (error.statusCode !== undefined && error.statusCode >= 400 && error.statusCode < 500) {
      return reply.status(error.statusCode).send({
        error: { code: error.code || 'REQUEST_ERROR', message: error.message, requestId },
      });
    }

    request.log.error({ err: error }, 'Error inesperado');
    return reply
      .status(500)
      .send({ error: { code: 'INTERNAL_ERROR', message: 'Error interno.', requestId } });
  });
}
