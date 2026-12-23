import { buildPage, decodeCursor, type Page } from '../../shared/pagination.js';
import type { HelloRepository } from './hello.repository.js';
import type { CreateHello, Hello } from './hello.schemas.js';

export interface HelloService {
  list(options: { limit: number; cursor?: string | undefined }): Promise<Page<Hello>>;
  create(input: CreateHello): Promise<Hello>;
}

export function createHelloService(repository: HelloRepository): HelloService {
  return {
    async list({ limit, cursor }) {
      const beforeId = cursor === undefined ? undefined : decodeCursor(cursor);
      const rows = await repository.findLatest({ take: limit + 1, beforeId });
      return buildPage(rows, limit);
    },

    create(input) {
      return repository.create(input);
    },
  };
}
