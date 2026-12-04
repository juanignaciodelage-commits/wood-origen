# Producción en Vercel: auditoría y plan (Central de Compras)

> Estado: **propuesta**. No se ha ejecutado nada en producción ni se ha desplegado.

## 1. En palabras simples

Vercel ejecuta la web en "máquinas de usar y tirar": su disco es de solo lectura (o se borra entre ejecuciones). Hoy el proyecto guarda los datos en archivos (`./data`, modo JSON) o en un archivo SQLite (`dev.db`). Eso funciona en tu ordenador, **pero en Vercel los datos se perderían o no se podrían escribir**. Hace falta una base de datos externa y persistente (propuesta: PostgreSQL gestionado).

## 2. Hallazgos

| # | Hallazgo | Impacto |
|---|---|---|
| 1 | Modo JSON (`DATA_DIR`) escribe en disco | No persiste en Vercel |
| 2 | SQLite `file:./dev.db` | No persiste ni admite escritura concurrente en Vercel |
| 3 | `next.config.ts` ejecuta `scripts/configure-prisma-provider.js` en build/dev y **reescribe `prisma/schema.prisma`** según el esquema de `DATABASE_URL` | El archivo versionado cambia solo (aparece como modificado en Git) |
| 4 | `postinstall` ejecuta `prisma generate` con el esquema SQLite versionado | En Vercel hay que asegurar que el proveedor se resuelve antes de generar |
| 5 | Las migraciones existentes son específicas de SQLite | Fallarían en PostgreSQL (`migration_lock.toml` indica `sqlite`) |
| 6 | Cron de Vercel Hobby: 1 ejecución/día | Frecuencias "cada hora" no aplican en ese plan |
| 7 | Límite de duración de funciones | Las rutas de sincronización exportan `maxDuration = 60`; cada tanda usa `PURCHASING_SYNC_BUDGET_MS` (50 s por defecto, 3,5–55 s) y guarda cursor para reanudar |

## 3. Propuesta de solución persistente (no destructiva)

1. Crear una base **PostgreSQL gestionada** (Neon o Vercel Marketplace → Postgres), con URL *pooled* para la app (`DATABASE_URL`) y URL directa para migraciones (`DIRECT_URL`, que habría que declarar como `directUrl` en el esquema; hoy no existe).
2. Aplicar `prisma/postgres/0001_baseline.sql` sobre la base **vacía** (contiene todo el esquema actual, incluidas las tablas de Compras). Después, marcar la baseline como aplicada con `prisma migrate resolve --applied`.
3. Configurar en Vercel: `DATABASE_URL`, `DIRECT_URL`, `DATA_PROVIDER=prisma`, `USE_MOCK_DATA=false`, `CRON_SECRET`, `SESSION_SECRET` (y los demás de la sección 14 del README).
4. (Opcional) Copiar los datos reales actuales con un script de solo lectura sobre SQLite → PostgreSQL. SQLite **no se toca**.
5. Probar en una *Preview Deployment* con una base de pruebas antes de tocar producción.

**Reversión:** SQLite y `data/` permanecen intactos; basta volver a la configuración anterior. Nada se elimina.

**Pendiente de decidir por ti:** proveedor de PostgreSQL, y si se quiere sustituir el reescrito automático del esquema (hallazgo 3) por un esquema PostgreSQL fijo en producción.

## 4. Cron y reanudación

- `vercel.json`: `/api/v1/cron/purchasing-sync` a las `0 4 * * *` (diario). Vercel envía `Authorization: Bearer <CRON_SECRET>`; sin `CRON_SECRET` el cron queda desactivado.
- Verificado en servidor real: matando el proceso en mitad de una ejecución, la siguiente llamada **reanudó la misma ejecución** y la completó. Las ejecuciones pausadas con más de 2 días se descartan.
- Si el catálogo supera lo que cabe en tandas diarias, usar un **worker/cola** (p. ej. Vercel Queues o un proceso aparte) que llame a `SupplierSyncService`; el servicio no depende de Next.
- **Caché:** las peticiones al proveedor envían `Cache-Control: no-cache` y las rutas de admin responden `private, no-store`, así que no se sirven precios antiguos desde caché.

## 5. Seguridad comprobada

- Todas las rutas administrativas de Compras, el cron y `/api/v1/admin/catalog/import` devuelven **401 sin sesión** (se corrigió un fallo real en la importación de catálogo: faltaba `await` y se leía una cookie con nombre erróneo).
- URLs introducidas por usuarios: solo `https` y puerto 443; sin credenciales en la URL; dominios autorizados; DNS comprobado **en el momento de conectar** (rechaza IPs privadas); cada redirección se revalida y no puede salir del dominio autorizado.

## 6. `npm audit`

Había 4 avisos altos, todos transitivos de `prisma → @prisma/config → deepmerge-ts / effect`. Solución compatible: `overrides` en `package.json` (`effect` 3.22.6, `deepmerge-ts` 8.0.2) → **0 vulnerabilidades**; se verificaron `prisma validate`, `migrate deploy`, `migrate diff` y `generate`. Actualizar a Prisma 7 sería un cambio mayor (rompiente) y no hace falta ahora.
