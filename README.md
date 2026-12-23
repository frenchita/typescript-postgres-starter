# TypeScript + PostgreSQL Starter

Una base lista para empezar el backend de tu startup: API en TypeScript con Fastify, Zod, Drizzle y PostgreSQL. Trae migraciones, seed, paginado, tests, lint y contexto para que los agentes de IA programen siguiendo la arquitectura.

El ejemplo es a propósito mínimo: un modelo `hello` con `id` y `message`. Sirve para ver el recorrido completo y copiarlo.

## Qué incluye

- **API:** Fastify 5, validación y tipos con Zod, documentación OpenAPI en `/docs`.
- **Base de datos:** PostgreSQL 18, Drizzle ORM, migraciones versionadas y seed repetible.
- **Paginado por cursor:** no repite ni saltea resultados aunque entren datos nuevos.
- **Calidad:** TypeScript estricto, ESLint con reglas de arquitectura, Prettier, y tests unitarios y de integración.
- **Producción:** configuración validada al arrancar, logs JSON, cabeceras de seguridad, CORS, rate limit, health checks, cierre ordenado y Dockerfile.
- **Agentes:** un único `AGENTS.md` y skills para Claude Code, Codex (ChatGPT), Gemini, Grok, DeepSeek, Cursor y Copilot.

## Requisitos

- Node.js 24 o superior
- Docker con Docker Compose (o un PostgreSQL propio)
- Git

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/frenchita/typescript-postgres-starter.git
cd typescript-postgres-starter
```

### 2. Instalar las dependencias

```bash
npm install
```

Este paso crea `package-lock.json`. Subilo a tu repositorio: lo necesitan `npm ci`, el Dockerfile y la CI.

### 3. Crear el archivo de configuración

Linux, macOS o WSL:

```bash
cp .env.example .env
```

Windows (PowerShell):

```powershell
Copy-Item .env.example .env
```

### 4. Levantar PostgreSQL, migrar y cargar datos

```bash
npm run db:up
npm run db:migrate
npm run db:seed
```

### 5. Arrancar

```bash
npm run dev
```

La API queda en `http://localhost:3000` y la documentación en `http://localhost:3000/docs`.

## Comprobar que funciona

```bash
curl http://localhost:3000/v1/hello
```

Salida esperada:

```json
{"data":[{"id":1,"message":"happy new year"}],"pagination":{"limit":10,"nextCursor":null}}
```

### Probar el paginado

Completá hasta 25 mensajes:

```bash
npm run db:seed -- 25
```

Pedí la primera página. Trae los últimos 10 mensajes y un `nextCursor`:

```bash
curl "http://localhost:3000/v1/hello"
```

Para la página siguiente, mandá ese valor en `cursor`. Con 25 mensajes el primero es `MTY`:

```bash
curl "http://localhost:3000/v1/hello?cursor=MTY"
```

Cuando `nextCursor` es `null`, no hay más páginas. Con `limit` cambiás el tamaño, de 1 a 100.

## Endpoints

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/v1/hello` | Últimos mensajes, paginados de a 10 |
| POST | `/v1/hello` | Crea un mensaje: `{"message":"hola"}` |
| GET | `/health/live` | El proceso responde |
| GET | `/health/ready` | Además, la base responde |
| GET | `/docs` | Documentación OpenAPI |

> El `POST` es de ejemplo y no pide autenticación. Agregala antes de publicar la API.

## Configuración

| Variable | Para qué sirve | Por defecto |
| --- | --- | --- |
| `NODE_ENV` | `development`, `test` o `production` | `development` |
| `HOST` | Interfaz donde escucha. El Dockerfile usa `0.0.0.0` | `127.0.0.1` |
| `PORT` | Puerto de la API | `3000` |
| `LOG_LEVEL` | Detalle de los logs | `info` |
| `DATABASE_URL` | Conexión a PostgreSQL | Obligatoria |
| `DATABASE_POOL_MAX` | Conexiones máximas por instancia | `10` |
| `CORS_ORIGINS` | Orígenes permitidos, separados por coma | Ninguno |
| `RATE_LIMIT_MAX` | Peticiones por minuto y por IP | `100` |
| `DOCS_ENABLED` | Publica `/docs` | `false` |
| `POSTGRES_PORT` | Puerto local del contenedor de PostgreSQL | `5432` |

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run check` | Formato, lint, tipos y todos los tests |
| `npm run test:unit` | Tests que no necesitan base de datos |
| `npm run test:integration` | Tests contra PostgreSQL |
| `npm run test:coverage` | Tests con cobertura mínima exigida |
| `npm run lint:fix` y `npm run format` | Corrigen lint y formato |
| `npm run db:generate -- --name nombre` | Genera una migración desde los esquemas |
| `npm run db:migrate` | Aplica las migraciones |
| `npm run build` y `npm start` | Compila y ejecuta la versión de producción |
| `npm run db:down` | Detiene PostgreSQL y conserva los datos |

Los tests de integración crean y usan una base aparte, `app_test`. Para apuntar a otra, definí `TEST_DATABASE_URL`: el nombre tiene que terminar en `_test`.

## Estructura

```text
src/
  server.ts            Arranque, puerto y cierre ordenado
  app.ts               Conecta los módulos y los plugins
  config/env.ts        Variables de entorno validadas con Zod
  db/                  Conexión, migraciones y seed
  modules/
    hello/             Módulo de referencia
      hello.routes.ts      HTTP
      hello.service.ts     Reglas de negocio
      hello.repository.ts  SQL
      hello.table.ts       Tabla
      hello.schemas.ts     Validación y tipos
      hello.seed.ts        Datos iniciales
    health/            Health checks
  plugins/             Errores y documentación
  shared/              Paginado, errores y tipos comunes
test/
  unit/                Sin base de datos
  integration/         Contra PostgreSQL real
drizzle/               Migraciones generadas
docs/                  Arquitectura y plantilla de CI
```

Las decisiones y sus motivos están en [docs/architecture.md](docs/architecture.md).

## Trabajar con agentes de IA

Las reglas viven en un solo lugar, [AGENTS.md](AGENTS.md). El resto de los archivos apunta ahí, así todos los agentes siguen los mismos patrones.

| Agente | Qué lee |
| --- | --- |
| Codex (ChatGPT) | `AGENTS.md` y `.agents/skills/` |
| Claude Code | `CLAUDE.md`, `.claude/skills/` y `.claude/agents/` |
| Gemini CLI | `GEMINI.md` |
| Grok Build | `AGENTS.md` y `.grok/skills/` |
| DeepSeek | `.deepcode/skills/` en Deep Code; `AGENTS.md` en los clientes que lo soportan |
| Cursor | `AGENTS.md` y `.cursor/rules/` |
| GitHub Copilot | `.github/copilot-instructions.md` |

Hay dos procedimientos listos: `new-module`, para crear un recurso completo, y `db-migration`, para cambiar la base. Un pedido de ejemplo:

```text
Creá el módulo customers con name y email único, siguiendo la skill new-module.
```

En un chat web, sin acceso al repositorio, pegá el contenido de `AGENTS.md` al empezar.

## Integración continua

La plantilla de GitHub Actions está en `docs/ci/github-actions.yml`. Para activarla:

```bash
mkdir -p .github/workflows
cp docs/ci/github-actions.yml .github/workflows/ci.yml
```

## Producción

```bash
docker build -t mi-api .
```

Aplicá las migraciones antes de levantar la versión nueva:

```bash
docker run --rm -e DATABASE_URL="TU_DATABASE_URL" mi-api node dist/db/migrate.js
docker run -p 3000:3000 -e DATABASE_URL="TU_DATABASE_URL" mi-api
```

## Solución de problemas

- **`Variables de entorno inválidas`**: falta el `.env` o tiene un valor incorrecto. El mensaje indica cuál. Volvé a copiar `.env.example`.
- **`ECONNREFUSED ...:5432`**: PostgreSQL no está corriendo. Ejecutá `npm run db:up` y revisá que Docker esté abierto.
- **`port is already allocated`**: el puerto 5432 está ocupado. Cambiá `POSTGRES_PORT` y el puerto de `DATABASE_URL` en `.env`. Para los tests, definí también `TEST_DATABASE_URL`.
- **`relation "hello" does not exist`**: faltan las migraciones. Ejecutá `npm run db:migrate`.
- **`EADDRINUSE: address already in use`**: el puerto 3000 está ocupado. Cambiá `PORT` en `.env`.

## Licencia

Dominio público ([The Unlicense](https://unlicense.org)). Podés usar, copiar, modificar, distribuir y vender este código, para lo que quieras, sin pedir permiso y sin nombrar al autor. Ver [LICENSE](LICENSE).

---

📖 Tutorial completo: https://danielsegovia.com/tutoriales/starter-typescript-postgresql/
