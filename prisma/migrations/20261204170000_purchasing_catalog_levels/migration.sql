-- Migración ADITIVA (sin DROP, sin DELETE, sin reescritura de tablas): solo nuevas columnas con valor por defecto y una tabla nueva.
-- Las filas existentes se conservan tal cual y reciben los valores por defecto.

-- Supplier: ciclo de vida, descubrimiento y compatibilidad
ALTER TABLE "Supplier" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'active';
ALTER TABLE "Supplier" ADD COLUMN "archivedAt" DATETIME;
ALTER TABLE "Supplier" ADD COLUMN "discoveredAt" DATETIME;
ALTER TABLE "Supplier" ADD COLUMN "compatibility" JSONB;
UPDATE "Supplier" SET "status" = 'paused' WHERE "active" = false;

-- SupplierProduct: estado del precio, confirmaciones e identificadores independientes
ALTER TABLE "SupplierProduct" ADD COLUMN "priceStatus" TEXT NOT NULL DEFAULT 'live';
ALTER TABLE "SupplierProduct" ADD COLUMN "priceAsOf" DATETIME;
ALTER TABLE "SupplierProduct" ADD COLUMN "priceConfirmation" JSONB;
ALTER TABLE "SupplierProduct" ADD COLUMN "identifiers" JSONB;
ALTER TABLE "SupplierProduct" ADD COLUMN "origin" TEXT NOT NULL DEFAULT 'web';

-- SupplierSyncRun: tipo de ejecución (sincronizar o solo descubrir categorías)
ALTER TABLE "SupplierSyncRun" ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'sync';

-- CanonicalMaterial: nivel 2 (material propio) con aprobación y enlace al borrador web
ALTER TABLE "CanonicalMaterial" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'pending_approval';
ALTER TABLE "CanonicalMaterial" ADD COLUMN "approvedBy" TEXT;
ALTER TABLE "CanonicalMaterial" ADD COLUMN "approvedAt" DATETIME;
ALTER TABLE "CanonicalMaterial" ADD COLUMN "favorite" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "CanonicalMaterial" ADD COLUMN "selectedForQuotes" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "CanonicalMaterial" ADD COLUMN "webProductId" TEXT;

-- CreateTable
CREATE TABLE "SupplierCategory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "parentKey" TEXT,
    "name" TEXT NOT NULL,
    "path" JSONB NOT NULL,
    "depth" INTEGER NOT NULL DEFAULT 0,
    "kind" TEXT NOT NULL DEFAULT 'unknown',
    "productCount" INTEGER,
    "selected" BOOLEAN NOT NULL DEFAULT false,
    "discoveredAt" DATETIME NOT NULL,
    "lastSeenAt" DATETIME NOT NULL,
    "lastSyncAt" DATETIME,
    "lastRunId" TEXT,
    "lastRunStatus" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SupplierCategory_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "SupplierCategory_supplierId_selected_idx" ON "SupplierCategory"("supplierId", "selected");
CREATE UNIQUE INDEX "SupplierCategory_supplierId_key_key" ON "SupplierCategory"("supplierId", "key");
