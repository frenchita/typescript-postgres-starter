import { sql } from 'drizzle-orm';
import { buildApp } from '../../src/app.js';
import { loadEnv } from '../../src/config/env.js';
import { connectDatabase, type Database } from '../../src/db/client.js';
import type { App } from '../../src/shared/http.js';
import { testDatabaseUrl } from './test-database.js';

export interface TestApp {
  app: App;
  db: Database;
  reset(): Promise<void>;
  close(): Promise<void>;
}

export async function createTestApp(overrides: Record<string, string> = {}): Promise<TestApp> {
  const env = loadEnv({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    DATABASE_URL: testDatabaseUrl,
    ...overrides,
  });
  const { db, pool } = connectDatabase(env.DATABASE_URL, 5);
  const app = await buildApp({ env, db });

  return {
    app,
    db,
    async reset() {
      await db.execute(sql`truncate table hello restart identity`);
    },
    async close() {
      await app.close();
      await pool.end();
    },
  };
}
