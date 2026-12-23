import { describe, expect, it } from 'vitest';
import { BadRequestError } from '../../src/shared/errors.js';
import { buildPage, decodeCursor, encodeCursor } from '../../src/shared/pagination.js';

describe('paginación', () => {
  it('codifica y decodifica el cursor', () => {
    expect(decodeCursor(encodeCursor(42))).toBe(42);
  });

  it.each(['no-es-un-cursor', encodeCursor(0), encodeCursor(1.5), encodeCursor(2_147_483_648)])(
    'rechaza el cursor %s',
    (cursor) => {
      expect(() => decodeCursor(cursor)).toThrow(BadRequestError);
    },
  );

  it('descarta la fila extra y devuelve el próximo cursor', () => {
    expect(buildPage([{ id: 3 }, { id: 2 }, { id: 1 }], 2)).toEqual({
      data: [{ id: 3 }, { id: 2 }],
      pagination: { limit: 2, nextCursor: encodeCursor(2) },
    });
  });

  it('no devuelve cursor en la última página', () => {
    expect(buildPage([{ id: 2 }, { id: 1 }], 2).pagination.nextCursor).toBeNull();
    expect(buildPage([], 2).pagination.nextCursor).toBeNull();
  });
});
