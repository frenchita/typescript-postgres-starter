---
name: new-module
description: Crea un módulo nuevo de la API (tabla, esquemas, repositorio, servicio, rutas y tests) con la arquitectura del proyecto. Usar al agregar un recurso o una entidad.
---

# Crear un módulo

Tomá `src/modules/hello/` como referencia y respetá `AGENTS.md`.

1. Definí con quien lo pide los campos, las reglas y los endpoints. No agregues campos que nadie pidió.
2. `src/modules/<nombre>/<nombre>.table.ts`: tabla de Drizzle con sus restricciones e índices.
3. Generá y revisá la migración siguiendo `.agents/skills/db-migration/SKILL.md`.
4. `<nombre>.schemas.ts`: esquemas Zod de entrada (`z.strictObject`) y de salida, con sus tipos inferidos.
5. `<nombre>.repository.ts`: interfaz y consultas. Las listas reciben `take` y `beforeId`.
6. `<nombre>.service.ts`: reglas de negocio. Recibe el repositorio por parámetro.
7. `<nombre>.routes.ts`: rutas bajo `/v1/<nombre>` con `tags`, `summary` y todas las respuestas.
8. Registralo en `src/app.ts`.
9. Agregá tests unitarios del servicio y de integración del endpoint: caso feliz, entrada inválida y paginado.
10. Sumá la tabla nueva al `truncate` de `test/support/test-app.ts`.
11. Corré `npm run check` y mostrá el resultado.
