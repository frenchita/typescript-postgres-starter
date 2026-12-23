import { buildApp } from './app.js';
import { loadEnv } from './config/env.js';
import { connectDatabase } from './db/client.js';

const env = loadEnv();
const { db, pool } = connectDatabase(env.DATABASE_URL, env.DATABASE_POOL_MAX);
const app = await buildApp({ env, db });

// Sin este listener, una conexión ociosa que se corta tira abajo el proceso.
pool.on('error', (error) => {
  app.log.error({ err: error }, 'Falló una conexión ociosa de Postgres');
});
app.addHook('onClose', () => pool.end());

// Cierre ordenado: termina las peticiones en curso y después cierra el pool.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    app.log.info({ signal }, 'Cerrando');
    void app.close();
  });
}

await app.listen({ host: env.HOST, port: env.PORT });
