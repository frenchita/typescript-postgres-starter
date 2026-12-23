import { describe, expect, it, vi } from 'vitest';
import type { HelloRepository } from '../../src/modules/hello/hello.repository.js';
import { createHelloService } from '../../src/modules/hello/hello.service.js';
import { encodeCursor } from '../../src/shared/pagination.js';

function fakeRepository() {
  return {
    findLatest: vi.fn<HelloRepository['findLatest']>().mockResolvedValue([]),
    create: vi.fn<HelloRepository['create']>(),
  };
}

describe('HelloService', () => {
  it('pide una fila de más para saber si hay otra página', async () => {
    const repository = fakeRepository();
    await createHelloService(repository).list({ limit: 10 });
    expect(repository.findLatest).toHaveBeenCalledWith({ take: 11, beforeId: undefined });
  });

  it('traduce el cursor al id desde el que sigue', async () => {
    const repository = fakeRepository();
    await createHelloService(repository).list({ limit: 5, cursor: encodeCursor(20) });
    expect(repository.findLatest).toHaveBeenCalledWith({ take: 6, beforeId: 20 });
  });
});
