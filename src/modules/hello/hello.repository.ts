import { desc, lt } from 'drizzle-orm';
import type { Database } from '../../db/client.js';
import type { CreateHello, Hello } from './hello.schemas.js';
import { helloTable } from './hello.table.js';

export interface HelloRepository {
  findLatest(options: { take: number; beforeId?: number | undefined }): Promise<Hello[]>;
  create(input: CreateHello): Promise<Hello>;
}

export function createHelloRepository(db: Database): HelloRepository {
  return {
    findLatest({ take, beforeId }) {
      return db
        .select()
        .from(helloTable)
        .where(beforeId === undefined ? undefined : lt(helloTable.id, beforeId))
        .orderBy(desc(helloTable.id))
        .limit(take);
    },

    async create(input) {
      const [row] = await db.insert(helloTable).values(input).returning();
      if (!row) throw new Error('El INSERT no devolvió la fila creada.');
      return row;
    },
  };
}
