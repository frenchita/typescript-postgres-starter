import { integer, pgTable, varchar } from 'drizzle-orm/pg-core';

export const MESSAGE_MAX_LENGTH = 280;

export const helloTable = pgTable('hello', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  message: varchar({ length: MESSAGE_MAX_LENGTH }).notNull(),
});
