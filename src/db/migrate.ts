import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { loadEnv } from '../config/env.js';
import { connectDatabase } from './client.js';

const { db, pool } = connectDatabase(loadEnv().DATABASE_URL, 1);

try {
  await migrate(db, { migrationsFolder: 'drizzle' });
  process.stdout.write('Migraciones aplicadas.\n');
} finally {
  await pool.end();
}
