import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Client } from 'pg';
import { connectDatabase } from '../../src/db/client.js';
import { testDatabaseName, testDatabaseUrl } from './test-database.js';

/** Crea la base de test si no existe y le aplica las migraciones reales. */
export default async function setup(): Promise<void> {
  const adminUrl = new URL(testDatabaseUrl);
  adminUrl.pathname = '/postgres';
  const admin = new Client({ connectionString: adminUrl.href });
  await admin.connect();
  try {
    const found = await admin.query('select 1 from pg_database where datname = $1', [
      testDatabaseName,
    ]);
    if (found.rowCount === 0) await admin.query(`create database "${testDatabaseName}"`);
  } finally {
    await admin.end();
  }

  const { db, pool } = connectDatabase(testDatabaseUrl, 1);
  try {
    await migrate(db, { migrationsFolder: 'drizzle' });
  } finally {
    await pool.end();
  }
}
