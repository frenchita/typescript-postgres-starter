import { z } from 'zod';
import { BadRequestError } from './errors.js';

const MAX_POSTGRES_INTEGER = 2_147_483_647;
const cursorId = z.coerce.number().int().min(1).max(MAX_POSTGRES_INTEGER);

export const paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(10),
  cursor: z.string().min(1).max(64).optional(),
});

export const paginationSchema = z.object({
  limit: z.number().int(),
  nextCursor: z.string().nullable(),
});

export interface Page<T> {
  data: T[];
  pagination: z.infer<typeof paginationSchema>;
}

/** El cursor es opaco para el cliente: así se puede cambiar por dentro sin romper la API. */
export function encodeCursor(id: number): string {
  return Buffer.from(String(id)).toString('base64url');
}

export function decodeCursor(cursor: string): number {
  const result = cursorId.safeParse(Buffer.from(cursor, 'base64url').toString('utf8'));
  if (!result.success) throw new BadRequestError('El cursor no es válido.');
  return result.data;
}

/** Recibe hasta `limit + 1` filas: la fila extra solo indica que hay otra página. */
export function buildPage<T extends { id: number }>(rows: T[], limit: number): Page<T> {
  const data = rows.slice(0, limit);
  const last = data.at(-1);
  const nextCursor = rows.length > limit && last ? encodeCursor(last.id) : null;
  return { data, pagination: { limit, nextCursor } };
}
