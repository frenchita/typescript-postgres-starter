import type { Database } from '../../db/client.js';
import { helloTable } from './hello.table.js';

export const SEED_MESSAGE = 'happy new year';

/** Completa hasta `target` filas. Repetirlo no duplica datos. */
export async function seedHello(db: Database, target: number): Promise<number> {
  const missing = Math.max(0, target - (await db.$count(helloTable)));
  if (missing > 0) {
    await db
      .insert(helloTable)
      .values(Array.from({ length: missing }, () => ({ message: SEED_MESSAGE })));
  }
  return missing;
}
