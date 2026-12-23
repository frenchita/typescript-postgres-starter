import { defineConfig } from 'drizzle-kit';

// `generate` compara los esquemas con drizzle/ y no necesita conexión a la base.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/modules/**/*.table.ts',
  out: './drizzle',
});
