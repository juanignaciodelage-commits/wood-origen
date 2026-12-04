-- CreateTable
CREATE TABLE "Supplier" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "baseUrl" TEXT NOT NULL,
    "adapterKey" TEXT NOT NULL,
    "allowedHosts" JSONB NOT NULL,
    "imageHosts" JSONB NOT NULL,
    "startUrls" JSONB NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "syncFrequency" TEXT NOT NULL DEFAULT 'manual',
    "showImagesInAdmin" BOOLEAN NOT NULL DEFAULT true,
    "imagesAuthorizedForWeb" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT NOT NULL DEFAULT '',
    "lastSyncAt" DATETIME,
    "lastSyncStatus" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SupplierProduct" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "contentHash" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "absentSince" DATETIME,
    "firstSeenAt" DATETIME NOT NULL,
    "lastSeenAt" DATETIME NOT NULL,
    "lastChangedAt" DATETIME NOT NULL,
    "lastDetailAt" DATETIME,
    "lastPriceChangeAt" DATETIME,
    "lastRunId" TEXT,
    "favorite" BOOLEAN NOT NULL DEFAULT false,
    "selectedForQuotes" BOOLEAN NOT NULL DEFAULT false,
    "approvedForWeb" BOOLEAN NOT NULL DEFAULT false,
    "canonicalMaterialId" TEXT,
    "linkStatus" TEXT NOT NULL DEFAULT 'unlinked',
    "professionalCost" JSONB,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SupplierProduct_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SupplierProduct_canonicalMaterialId_fkey" FOREIGN KEY ("canonicalMaterialId") REFERENCES "CanonicalMaterial" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupplierPriceHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierProductId" TEXT NOT NULL,
    "runId" TEXT,
    "observedAt" DATETIME NOT NULL,
    "amount" TEXT,
    "previousAmount" TEXT,
    "currency" TEXT,
    "taxIncluded" BOOLEAN,
    "priceUnit" TEXT,
    "source" TEXT NOT NULL DEFAULT 'sync',
    CONSTRAINT "SupplierPriceHistory_supplierProductId_fkey" FOREIGN KEY ("supplierProductId") REFERENCES "SupplierProduct" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupplierSyncRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "trigger" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "startedAt" DATETIME NOT NULL,
    "heartbeatAt" DATETIME NOT NULL,
    "finishedAt" DATETIME,
    "cursor" JSONB NOT NULL,
    "stats" JSONB NOT NULL,
    "changes" JSONB NOT NULL,
    "incidents" JSONB NOT NULL,
    "invocations" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "SupplierSyncRun_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupplierSyncLock" (
    "supplierId" TEXT NOT NULL PRIMARY KEY,
    "owner" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "CanonicalMaterial" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "unit" TEXT,
    "notes" TEXT NOT NULL DEFAULT '',
    "woSku" TEXT,
    "fcReference" TEXT,
    "skuApprovedBy" TEXT,
    "skuApprovedAt" DATETIME,
    "salePrice" TEXT,
    "preferredOfferId" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Supplier_slug_key" ON "Supplier"("slug");

-- CreateIndex
CREATE INDEX "SupplierProduct_supplierId_status_idx" ON "SupplierProduct"("supplierId", "status");

-- CreateIndex
CREATE INDEX "SupplierProduct_canonicalMaterialId_idx" ON "SupplierProduct"("canonicalMaterialId");

-- CreateIndex
CREATE UNIQUE INDEX "SupplierProduct_supplierId_externalId_key" ON "SupplierProduct"("supplierId", "externalId");

-- CreateIndex
CREATE INDEX "SupplierPriceHistory_supplierProductId_observedAt_idx" ON "SupplierPriceHistory"("supplierProductId", "observedAt");

-- CreateIndex
CREATE INDEX "SupplierSyncRun_supplierId_startedAt_idx" ON "SupplierSyncRun"("supplierId", "startedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CanonicalMaterial_woSku_key" ON "CanonicalMaterial"("woSku");

