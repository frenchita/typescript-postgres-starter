import { describe, expect, it } from 'vitest';
import { loadEnv } from '../../src/config/env.js';

const DATABASE_URL = 'postgres://app:app@localhost:5432/app';

describe('loadEnv', () => {
  it('aplica valores por defecto seguros', () => {
    expect(loadEnv({ DATABASE_URL })).toMatchObject({
      PORT: 3000,
      CORS_ORIGINS: [],
      DOCS_ENABLED: false,
    });
  });

  it('separa los orígenes de CORS', () => {
    const env = loadEnv({ DATABASE_URL, CORS_ORIGINS: 'https://a.com, https://b.com' });
    expect(env.CORS_ORIGINS).toEqual(['https://a.com', 'https://b.com']);
  });

  it.each([{}, { DATABASE_URL: 'mysql://localhost/app' }, { DATABASE_URL, PORT: '0' }])(
    'rechaza una configuración inválida: %j',
    (source) => {
      expect(() => loadEnv(source)).toThrow('Variables de entorno inválidas');
    },
  );
});
