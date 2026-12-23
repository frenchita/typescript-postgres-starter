import { z } from 'zod';
import { loadEnv } from '../config/env.js';
import { seedHello } from '../modules/hello/hello.seed.js';
import { connectDatabase } from './client.js';

// `npm run db:seed` deja 1 mensaje; `npm run db:seed -- 25` deja 25 para probar el paginado.
const target = z.coerce.number().int().min(1).max(1_000).default(1).parse(process.argv[2]);
const env = loadEnv();

if (env.NODE_ENV === 'production') {
  throw new Error('El seed es solo para desarrollo.');
}

const { db, pool } = connectDatabase(env.DATABASE_URL, 1);

try {
  const inserted = await seedHello(db, target);
  process.stdout.write(`Seed listo: ${inserted} mensajes nuevos.\n`);
} finally {
  await pool.end();
}
