import { afterEach, describe, expect, it } from 'vitest';
import { createTestApp, type TestApp } from '../support/test-app.js';

describe('app', () => {
  let test: TestApp | undefined;

  afterEach(async () => {
    await test?.close();
    test = undefined;
  });

  it('informa que está viva y lista', async () => {
    test = await createTestApp();
    for (const url of ['/health/live', '/health/ready']) {
      const response = await test.app.inject({ url });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({ status: 'ok' });
    }
  });

  it('deja de estar lista si la base no responde, pero sigue viva', async () => {
    test = await createTestApp({ DATABASE_URL: 'postgres://app:app@localhost:1/app' });
    expect((await test.app.inject({ url: '/health/live' })).statusCode).toBe(200);
    expect((await test.app.inject({ url: '/health/ready' })).statusCode).toBe(503);
  });

  it('no filtra detalles internos en un error 500', async () => {
    test = await createTestApp({ DATABASE_URL: 'postgres://app:secreto@localhost:1/app' });
    const response = await test.app.inject({ url: '/v1/hello' });
    expect(response.statusCode).toBe(500);
    expect(response.json()).toMatchObject({
      error: { code: 'INTERNAL_ERROR', message: 'Error interno.' },
    });
  });

  it('responde 404 con el formato de error de la API', async () => {
    test = await createTestApp();
    const response = await test.app.inject({ url: '/no-existe' });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
  });

  it('limita la cantidad de peticiones', async () => {
    test = await createTestApp({ RATE_LIMIT_MAX: '1' });
    expect((await test.app.inject({ url: '/v1/hello' })).statusCode).toBe(200);
    expect((await test.app.inject({ url: '/v1/hello' })).statusCode).toBe(429);
  });

  it('permite CORS solo a los orígenes configurados', async () => {
    test = await createTestApp({ CORS_ORIGINS: 'https://app.example.com' });
    const request = (origin: string) =>
      test?.app.inject({ url: '/health/live', headers: { origin } });
    const allowed = await request('https://app.example.com');
    const denied = await request('https://otro.example.com');
    expect(allowed?.headers['access-control-allow-origin']).toBe('https://app.example.com');
    expect(denied?.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('publica OpenAPI solo si está habilitado', async () => {
    test = await createTestApp({ DOCS_ENABLED: 'true' });
    const response = await test.app.inject({ url: '/docs/json' });
    expect(response.json()).toMatchObject({ paths: { '/v1/hello': { get: {}, post: {} } } });
    await test.close();

    test = await createTestApp();
    expect((await test.app.inject({ url: '/docs/json' })).statusCode).toBe(404);
  });
});
