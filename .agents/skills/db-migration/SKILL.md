---
name: db-migration
description: Cambia el esquema de PostgreSQL con Drizzle y genera una migración segura. Usar al crear o modificar tablas, columnas, índices o restricciones.
---

# Cambiar la base de datos

1. Editá el `*.table.ts` del módulo.
2. Generá la migración: `npm run db:generate -- --name descripcion_corta`.
3. Leé el SQL generado completo. Si borra o renombra algo, frená y pedí confirmación.
4. Si la tabla ya tiene datos, hacelo en pasos compatibles con la versión que está corriendo:
   - Columna obligatoria: agregarla opcional, completar los datos y después sumar `NOT NULL`.
   - Renombrar: crear la nueva, escribir en las dos, migrar los datos y borrar la vieja en otro deploy.
5. Validá con `npm run db:check` y aplicala en local con `npm run db:migrate`.
6. Corré `npm run check`: los tests de integración aplican las migraciones reales.
7. Subí juntos el cambio de esquema, el SQL y `drizzle/meta/`.
