# Guía para agentes

Fuente única de contexto del proyecto. Los demás archivos de agentes apuntan acá: si cambia una regla, se cambia solo en este archivo.

## Proyecto

API en TypeScript (ESM) con Fastify 5, Zod 4, Drizzle ORM y PostgreSQL. Tests con Vitest. Node.js 24.

## Comandos

| Para | Comando |
| --- | --- |
| Levantar Postgres | `npm run db:up` |
| Desarrollar | `npm run dev` |
| Validar todo antes de terminar | `npm run check` |
| Tests sin base de datos | `npm run test:unit` |
| Un solo archivo | `npx vitest run test/unit/pagination.test.ts` |
| Generar una migración | `npm run db:generate -- --name descripcion_corta` |
| Aplicar migraciones | `npm run db:migrate` |

## Arquitectura

Módulos por funcionalidad en `src/modules/<nombre>/`. Las dependencias van en un solo sentido:

`routes` (HTTP) → `service` (reglas de negocio) → `repository` (SQL) → `table` (esquema)

- `*.routes.ts`: declara ruta y esquemas Zod, llama al servicio. Sin reglas de negocio ni SQL.
- `*.service.ts`: no importa Fastify, Drizzle ni `pg`. Recibe el repositorio por parámetro. ESLint lo controla.
- `*.repository.ts`: único lugar con consultas. Expone una interfaz para poder reemplazarlo en los tests.
- `*.schemas.ts`: esquemas Zod. Los tipos salen con `z.infer`, no se escriben dos veces.
- `src/app.ts`: conecta los módulos. `src/server.ts`: arranque, puerto y cierre.
- `src/shared/`: solo lo que usan dos o más módulos.

`src/modules/hello/` es el módulo de referencia: ante la duda, copiá su forma.

## Reglas

- Validá toda entrada con Zod en el borde: body, query, params y variables de entorno.
- Toda ruta declara sus respuestas en `response`, incluidos los errores.
- Los errores esperados se lanzan con las clases de `src/shared/errors.ts`. No armes respuestas de error en las rutas.
- Las listas se paginan con cursor usando `src/shared/pagination.ts`. No uses `OFFSET`.
- Los imports relativos llevan extensión `.js`, aunque el archivo sea `.ts`.
- Sin `any`, sin `@ts-ignore` y sin desactivar reglas de ESLint para que pase.
- Usá `request.log` o `app.log`, nunca `console`. No registres secretos ni datos personales.
- Una variable de entorno nueva va en `src/config/env.ts` y en `.env.example`.
- No agregues dependencias si alcanza con lo que ya hay. Si hace falta una, explicá por qué.

## Base de datos

- El esquema se cambia en `*.table.ts` y después se genera la migración. No escribas a mano los archivos de `drizzle/meta/`.
- No edites una migración que ya se aplicó en otro entorno: creá una nueva.
- Pedí confirmación antes de borrar tablas, columnas o datos.

## Tests

- Regla de negocio: test unitario del servicio con un repositorio falso.
- Endpoint o consulta: test de integración contra Postgres real.
- Al corregir un bug, primero escribí el test que lo reproduce.

## Antes de dar algo por terminado

1. `npm run check` pasa completo. Si no pudiste correrlo, decilo.
2. Los cambios de esquema incluyen su migración.
3. El README está al día si cambió cómo se instala o se usa.

## Límites

- No leas ni modifiques `.env`. Para saber qué variables existen, mirá `.env.example`.
- No hagas push, deploy ni migraciones en producción sin que te lo pidan.

## Procedimientos

- Crear un módulo: `.agents/skills/new-module/SKILL.md`
- Cambiar la base de datos: `.agents/skills/db-migration/SKILL.md`
