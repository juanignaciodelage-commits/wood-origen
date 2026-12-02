# Migrar de datos mock (JSON) a Prisma

El proyecto ya incluye `prisma/schema.prisma` y los adaptadores `src/core/infrastructure/prisma/*`, que implementan los mismos puertos que el adaptador JSON. Nada del dominio ni de la aplicación cambia.

## 1. Probar con SQLite (sin servidor)

```bash
# .env.local
DATA_PROVIDER=prisma
DATABASE_URL="file:./dev.db"

npm run db:push      # crea las tablas
npm run dev          # con USE_MOCK_DATA=true carga los datos mock si la base está vacía
```

`npm run db:seed` carga los mocks manualmente (`prisma/seed.ts`).

## 2. Producción (PostgreSQL)

1. En `prisma/schema.prisma` cambia `provider = "sqlite"` por `"postgresql"`.
2. `DATABASE_URL="postgresql://user:pass@host:5432/woodorigen"`.
3. `npm run db:migrate` (crea la migración inicial) y despliega con `prisma migrate deploy`.
4. `USE_MOCK_DATA=false` para arrancar sin contenido de demostración y crear el contenido real desde el admin (**Empresa y portada** primero).

## 3. Quitar los datos mock del código

- Borra `src/core/infrastructure/mock/` y `prisma/seed.ts`.
- En `container.ts` elimina el import `seedMockContent` y el bloque `// MOCK`.
- En `tests/helpers.ts` sustituye `seedMockContent` por tus propios fixtures (los tests actuales usan los IDs del mock: `prd_iroko`, `srv_restauracion`…).
- Opcional: borra el adaptador JSON (`persistence/`) cuando ya no lo necesites; los tests pueden correr contra Prisma con `TEST_DB=prisma DATABASE_URL=file:./test.db npm test`.

## Modelo de datos

| Tabla | Contenido |
|---|---|
| `ContentRecord` | Todas las colecciones editoriales (`collection` = products, services, projects, categories, faqs, pages, company). `draft` y `published` como JSON, `revision`, `publishedVersion`, `slugHistory`. |
| `RequestRecord` | Solicitudes (presupuesto/muestra/contacto) con `idempotencyKey` único y `sequence` para la referencia `WO-AAAA-NNNN`. |
| `MediaAsset` | Metadatos de imágenes (los bytes van por el puerto `MediaStorage`: disco hoy, S3 mañana). |
| `AuditEntry` | Historial de operaciones (publicar, retirar, subir…). |
| `Counter` | Secuencias. |

Diseño deliberado: el contenido va como JSON versionado para que añadir campos a una entidad no requiera migraciones y la proyección pública siga siendo la única puerta de salida. Si necesitas consultas por columna (búsqueda, filtros SQL), añade columnas denormalizadas (`slug`, `title`, `categoryId`…) y rellénalas en `PrismaContentRepository.update()`; el resto no cambia.

## Imágenes en producción

`LocalMediaStorage` guarda en `UPLOADS_DIR`. En despliegues sin disco persistente implementa `MediaStorage` para S3/R2 (3 métodos: `put`, `read`, `remove`) y regístralo en `container.ts`.

## Autenticación admin

Hoy: un usuario por variables de entorno (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`). Para varios usuarios añade un modelo `AdminUser` e implementa `AdminSessionService` (`authenticate` / `verify`).
