const DEFAULT_URL = 'postgres://app:app@localhost:5432/app_test';

export const testDatabaseUrl = process.env.TEST_DATABASE_URL ?? DEFAULT_URL;
export const testDatabaseName = new URL(testDatabaseUrl).pathname.slice(1);

// Los tests vacían las tablas: este control evita apuntar por error a otra base.
if (!/^[a-z0-9_]+_test$/.test(testDatabaseName)) {
  throw new Error('TEST_DATABASE_URL tiene que apuntar a una base cuyo nombre termine en _test.');
}
