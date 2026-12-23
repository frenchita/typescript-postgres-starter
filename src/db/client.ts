import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

export type Database = NodePgDatabase;

export interface DatabaseConnection {
  db: Database;
  pool: Pool;
}

export function connectDatabase(url: string, max = 10): DatabaseConnection {
  const pool = new Pool({ connectionString: url, max, connectionTimeoutMillis: 5_000 });
  return { db: drizzle({ client: pool }), pool };
}
