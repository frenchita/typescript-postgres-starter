# Arquitectura

## Recorrido de una petición

`GET /v1/hello?limit=10`

1. `hello.routes.ts` valida la query con Zod. Si está mal, responde 400 y no sigue.
2. `hello.service.ts` traduce el cursor y pide `limit + 1` filas.
3. `hello.repository.ts` ejecuta la consulta por clave primaria.
4. `pagination.ts` descarta la fila extra y arma `nextCursor`.
5. Fastify serializa la respuesta con el esquema de salida: un campo que no está declarado no sale.

## Decisiones

**Monolito modular.** Un proceso, un deploy y una base, con límites claros entre módulos. Si algún día un módulo necesita vivir aparte, ya está separado. Empezar con microservicios es pagar ese costo por adelantado.

**Dependencias por parámetro, sin contenedor.** `src/app.ts` arma repositorio, servicio y rutas a mano. Se lee de arriba abajo y los tests reemplazan lo que necesitan.

**Paginado por cursor.** `OFFSET` recorre y descarta filas, y además repite o saltea resultados si entran datos nuevos mientras alguien pagina. El cursor va directo por el índice de la clave primaria.

**El orden sale del `id`.** El modelo solo tiene `id` y `message`, y un id autoincremental alcanza para ordenar por creación. Si tu tabla ordena por otro campo, sumá el `id` como desempate y un índice con los dos.

**Tests de integración con Postgres real.** Una base simulada no detecta un SQL mal escrito ni una migración rota.

**Migraciones fuera del arranque.** Se aplican como un paso del deploy, antes de levantar la versión nueva. Así, varias instancias no compiten por migrar.

## Qué agregar cuando haga falta

- **Autenticación y permisos:** antes de publicar cualquier ruta que escriba o devuelva datos privados.
- **Rate limit compartido:** el actual cuenta por instancia. Con más de una, usá Redis.
- **Proxy inverso:** detrás de un balanceador, configurá `trustProxy` en Fastify con la IP del proxy para que el límite use la IP real.
- **Trazas y métricas:** cada respuesta ya trae `x-request-id`; OpenTelemetry es el paso siguiente.
