import { z } from 'zod';
import { paginationSchema } from '../../shared/pagination.js';

export const helloSchema = z.object({
  id: z.number().int(),
  message: z.string(),
});

export const createHelloSchema = z.strictObject({
  message: z.string().trim().min(1).max(280),
});

export const helloPageSchema = z.object({
  data: z.array(helloSchema),
  pagination: paginationSchema,
});

export type Hello = z.infer<typeof helloSchema>;
export type CreateHello = z.infer<typeof createHelloSchema>;
