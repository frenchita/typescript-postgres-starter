import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { seedHello, SEED_MESSAGE } from '../../src/modules/hello/hello.seed.js';
import type { Hello } from '../../src/modules/hello/hello.schemas.js';
import type { Page } from '../../src/shared/pagination.js';
import { createTestApp, type TestApp } from '../support/test-app.js';

describe('/v1/hello', () => {
  let test: TestApp;

  beforeAll(async () => {
    test = await createTestApp();
  });
  beforeEach(() => test.reset());
  afterAll(() => test.close());

  const list = async (query = '') => {
    const response = await test.app.inject({ url: `/v1/hello${query}` });
    expect(response.statusCode).toBe(200);
    return response.json<Page<Hello>>();
  };

  it('devuelve una lista vacía si no hay mensajes', async () => {
    expect(await list()).toEqual({ data: [], pagination: { limit: 10, nextCursor: null } });
  });

  it('devuelve los últimos 10, del más nuevo al más viejo', async () => {
    await seedHello(test.db, 12);
    const { data } = await list();
    expect(data.map(({ id }) => id)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
    expect(data[0]).toEqual({ id: 12, message: SEED_MESSAGE });
  });

  it('recorre todas las páginas sin repetir ni saltear, aunque entren mensajes nuevos', async () => {
    await seedHello(test.db, 25);
    const first = await list();
    await seedHello(test.db, 26);
    const second = await list(`?cursor=${String(first.pagination.nextCursor)}`);
    const third = await list(`?cursor=${String(second.pagination.nextCursor)}`);

    const ids = [first, second, third].flatMap((page) => page.data.map(({ id }) => id));
    expect(ids).toEqual(Array.from({ length: 25 }, (_, index) => 25 - index));
    expect(third.pagination.nextCursor).toBeNull();
  });

  it.each(['?limit=0', '?limit=101', '?limit=abc', '?cursor=basura'])(
    'responde 400 con %s',
    async (query) => {
      const response = await test.app.inject({ url: `/v1/hello${query}` });
      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({
        error: { requestId: response.headers['x-request-id'] },
      });
    },
  );

  it('crea un mensaje', async () => {
    const response = await test.app.inject({
      method: 'POST',
      url: '/v1/hello',
      payload: { message: '  hola  ' },
    });
    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({ id: 1, message: 'hola' });
  });

  it.each([{}, { message: '   ' }, { message: 'a'.repeat(281) }, { message: 'hola', id: 99 }])(
    'rechaza el cuerpo inválido %#',
    async (payload) => {
      const response = await test.app.inject({ method: 'POST', url: '/v1/hello', payload });
      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
    },
  );

  it('el seed no duplica datos', async () => {
    expect(await seedHello(test.db, 1)).toBe(1);
    expect(await seedHello(test.db, 1)).toBe(0);
    expect((await list()).data).toEqual([{ id: 1, message: 'happy new year' }]);
  });
});
