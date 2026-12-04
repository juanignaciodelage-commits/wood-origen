/**
 * Adaptadores Prisma de los puertos de la Central de Compras.
 * Los campos JSON se guardan tal cual; las fechas se convierten ISO <-> Date.
 */
import { Prisma, type PrismaClient } from "@prisma/client";
import type {
  CanonicalMaterial,
  OfferIdentifiers,
  PriceConfirmation,
  PriceHistoryEntry,
  ProfessionalCost,
  Supplier,
  SupplierCategory,
  SupplierCompatibility,
  SupplierProduct,
  SyncCursor,
  SyncRun,
} from "../../domain/purchasing/entities";
import type { NormalizedProduct } from "../../domain/purchasing/normalized-product";
import type {
  CanonicalMaterialRepository,
  SupplierCategoryRepository,
  PriceHistoryRepository,
  SupplierProductFilter,
  SupplierProductRepository,
  SupplierRepository,
  SyncLock,
  SyncRunRepository,
} from "../../application/ports/purchasing-ports";
import { notFound } from "../../domain/shared/errors";

type Json = Prisma.InputJsonValue;
const iso = (d: Date | null) => (d ? d.toISOString() : null);
const date = (s: string | null) => (s ? new Date(s) : null);
const isUnique = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

type SupplierRow = Awaited<ReturnType<PrismaClient["supplier"]["findFirstOrThrow"]>>;
const toSupplier = (r: SupplierRow): Supplier => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  baseUrl: r.baseUrl,
  adapterKey: r.adapterKey,
  allowedHosts: r.allowedHosts as string[],
  imageHosts: r.imageHosts as string[],
  startUrls: r.startUrls as string[],
  status: r.status as Supplier["status"],
  archivedAt: iso(r.archivedAt),
  discoveredAt: iso(r.discoveredAt),
  compatibility: (r.compatibility as unknown as SupplierCompatibility | null) ?? null,
  syncFrequency: r.syncFrequency as Supplier["syncFrequency"],
  showImagesInAdmin: r.showImagesInAdmin,
  imagesAuthorizedForWeb: r.imagesAuthorizedForWeb,
  notes: r.notes,
  lastSyncAt: iso(r.lastSyncAt),
  lastSyncStatus: r.lastSyncStatus as Supplier["lastSyncStatus"],
  createdAt: r.createdAt.toISOString(),
  updatedAt: r.updatedAt.toISOString(),
});

export class PrismaSupplierRepository implements SupplierRepository {
  constructor(private db: PrismaClient) {}
  async list() {
    return (await this.db.supplier.findMany({ orderBy: { name: "asc" } })).map(toSupplier);
  }
  async get(id: string) {
    const r = await this.db.supplier.findUnique({ where: { id } });
    return r ? toSupplier(r) : null;
  }
  async getBySlug(slug: string) {
    const r = await this.db.supplier.findUnique({ where: { slug } });
    return r ? toSupplier(r) : null;
  }
  async save(s: Supplier) {
    const data = {
      slug: s.slug,
      name: s.name,
      baseUrl: s.baseUrl,
      adapterKey: s.adapterKey,
      allowedHosts: s.allowedHosts as Json,
      imageHosts: s.imageHosts as Json,
      startUrls: s.startUrls as Json,
      active: s.status === "active",
      status: s.status,
      archivedAt: date(s.archivedAt),
      discoveredAt: date(s.discoveredAt),
      compatibility: s.compatibility === null ? Prisma.DbNull : (s.compatibility as unknown as Json),
      syncFrequency: s.syncFrequency,
      showImagesInAdmin: s.showImagesInAdmin,
      imagesAuthorizedForWeb: s.imagesAuthorizedForWeb,
      notes: s.notes,
      lastSyncAt: date(s.lastSyncAt),
      lastSyncStatus: s.lastSyncStatus,
      createdAt: new Date(s.createdAt),
      updatedAt: new Date(s.updatedAt),
    };
    return toSupplier(await this.db.supplier.upsert({ where: { id: s.id }, create: { id: s.id, ...data }, update: data }));
  }
}

type ProductRow = Awaited<ReturnType<PrismaClient["supplierProduct"]["findFirstOrThrow"]>>;
const toProduct = (r: ProductRow): SupplierProduct => ({
  id: r.id,
  supplierId: r.supplierId,
  externalId: r.externalId,
  data: r.data as unknown as NormalizedProduct,
  contentHash: r.contentHash,
  status: r.status as SupplierProduct["status"],
  absentSince: iso(r.absentSince),
  firstSeenAt: r.firstSeenAt.toISOString(),
  lastSeenAt: r.lastSeenAt.toISOString(),
  lastChangedAt: r.lastChangedAt.toISOString(),
  lastDetailAt: iso(r.lastDetailAt),
  lastPriceChangeAt: iso(r.lastPriceChangeAt),
  lastRunId: r.lastRunId,
  favorite: r.favorite,
  selectedForQuotes: r.selectedForQuotes,
  approvedForWeb: r.approvedForWeb,
  canonicalMaterialId: r.canonicalMaterialId,
  linkStatus: r.linkStatus as SupplierProduct["linkStatus"],
  professionalCost: (r.professionalCost as unknown as ProfessionalCost | null) ?? null,
  priceStatus: r.priceStatus as SupplierProduct["priceStatus"],
  priceAsOf: iso(r.priceAsOf),
  priceConfirmation: (r.priceConfirmation as unknown as PriceConfirmation | null) ?? null,
  identifiers: { catalogCode: null, fcReference: null, proposedWoSku: null, ...((r.identifiers as unknown as Partial<OfferIdentifiers> | null) ?? {}) },
  origin: r.origin as SupplierProduct["origin"],
  createdAt: r.createdAt.toISOString(),
  updatedAt: r.updatedAt.toISOString(),
});

const productData = (p: SupplierProduct) => ({
  data: p.data as unknown as Json,
  contentHash: p.contentHash,
  status: p.status,
  absentSince: date(p.absentSince),
  firstSeenAt: new Date(p.firstSeenAt),
  lastSeenAt: new Date(p.lastSeenAt),
  lastChangedAt: new Date(p.lastChangedAt),
  lastDetailAt: date(p.lastDetailAt),
  lastPriceChangeAt: date(p.lastPriceChangeAt),
  lastRunId: p.lastRunId,
  favorite: p.favorite,
  selectedForQuotes: p.selectedForQuotes,
  approvedForWeb: p.approvedForWeb,
  canonicalMaterialId: p.canonicalMaterialId,
  linkStatus: p.linkStatus,
  professionalCost: p.professionalCost === null ? Prisma.DbNull : (p.professionalCost as unknown as Json),
  priceStatus: p.priceStatus,
  priceAsOf: date(p.priceAsOf),
  priceConfirmation: p.priceConfirmation === null ? Prisma.DbNull : (p.priceConfirmation as unknown as Json),
  identifiers: p.identifiers as unknown as Json,
  origin: p.origin,
  updatedAt: new Date(p.updatedAt),
});

export class PrismaSupplierProductRepository implements SupplierProductRepository {
  constructor(private db: PrismaClient) {}
  async get(id: string) {
    const r = await this.db.supplierProduct.findUnique({ where: { id } });
    return r ? toProduct(r) : null;
  }
  async getByExternal(supplierId: string, externalId: string) {
    const r = await this.db.supplierProduct.findUnique({ where: { supplierId_externalId: { supplierId, externalId } } });
    return r ? toProduct(r) : null;
  }
  async list(filter: SupplierProductFilter = {}) {
    const rows = await this.db.supplierProduct.findMany({ where: { supplierId: filter.supplierId, canonicalMaterialId: filter.canonicalMaterialId } });
    return rows.map(toProduct);
  }
  async upsert(supplierId: string, externalId: string, build: (c: SupplierProduct | null) => SupplierProduct) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const row = await this.db.supplierProduct.findUnique({ where: { supplierId_externalId: { supplierId, externalId } } });
      const product = build(row ? toProduct(row) : null);
      try {
        if (row) {
          return { product: toProduct(await this.db.supplierProduct.update({ where: { id: row.id }, data: productData(product) })), created: false };
        }
        const created = await this.db.supplierProduct.create({ data: { id: product.id, supplierId, externalId, createdAt: new Date(product.createdAt), ...productData(product) } });
        return { product: toProduct(created), created: true };
      } catch (e) {
        if (!isUnique(e) || attempt === 1) throw e; // carrera: otro proceso creó la misma clave; se reintenta como actualización
      }
    }
    throw new Error("unreachable");
  }
  async update(id: string, fn: (c: SupplierProduct) => SupplierProduct) {
    const row = await this.db.supplierProduct.findUnique({ where: { id } });
    if (!row) throw notFound("Producto");
    return toProduct(await this.db.supplierProduct.update({ where: { id }, data: productData(fn(toProduct(row))) }));
  }
}

export class PrismaPriceHistoryRepository implements PriceHistoryRepository {
  constructor(private db: PrismaClient) {}
  async append(e: PriceHistoryEntry) {
    await this.db.supplierPriceHistory.create({
      data: { id: e.id, supplierProductId: e.supplierProductId, runId: e.runId, observedAt: new Date(e.observedAt), amount: e.amount, previousAmount: e.previousAmount, currency: e.currency, taxIncluded: e.taxIncluded, priceUnit: e.priceUnit, source: e.source },
    });
  }
  async listByProduct(id: string) {
    const rows = await this.db.supplierPriceHistory.findMany({ where: { supplierProductId: id }, orderBy: { observedAt: "asc" } });
    return rows.map((r): PriceHistoryEntry => ({ id: r.id, supplierProductId: r.supplierProductId, runId: r.runId, observedAt: r.observedAt.toISOString(), amount: r.amount, previousAmount: r.previousAmount, currency: r.currency, taxIncluded: r.taxIncluded, priceUnit: r.priceUnit, source: r.source as PriceHistoryEntry["source"] }));
  }
}

type RunRow = Awaited<ReturnType<PrismaClient["supplierSyncRun"]["findFirstOrThrow"]>>;
const toRun = (r: RunRow): SyncRun => ({
  id: r.id,
  supplierId: r.supplierId,
  kind: (r.kind as SyncRun["kind"]) ?? "sync",
  trigger: r.trigger as SyncRun["trigger"],
  status: r.status as SyncRun["status"],
  startedAt: r.startedAt.toISOString(),
  heartbeatAt: r.heartbeatAt.toISOString(),
  finishedAt: iso(r.finishedAt),
  cursor: r.cursor as unknown as SyncCursor,
  stats: r.stats as unknown as SyncRun["stats"],
  changes: r.changes as unknown as SyncRun["changes"],
  incidents: r.incidents as unknown as SyncRun["incidents"],
  invocations: r.invocations,
});
const runData = (r: SyncRun) => ({
  kind: r.kind ?? "sync",
  trigger: r.trigger,
  status: r.status,
  startedAt: new Date(r.startedAt),
  heartbeatAt: new Date(r.heartbeatAt),
  finishedAt: date(r.finishedAt),
  cursor: r.cursor as unknown as Json,
  stats: r.stats as unknown as Json,
  changes: r.changes as unknown as Json,
  incidents: r.incidents as unknown as Json,
  invocations: r.invocations,
});

export class PrismaSyncRunRepository implements SyncRunRepository {
  constructor(private db: PrismaClient) {}
  async create(run: SyncRun) {
    return toRun(await this.db.supplierSyncRun.create({ data: { id: run.id, supplierId: run.supplierId, ...runData(run) } }));
  }
  async save(run: SyncRun) {
    return toRun(await this.db.supplierSyncRun.upsert({ where: { id: run.id }, create: { id: run.id, supplierId: run.supplierId, ...runData(run) }, update: runData(run) }));
  }
  async get(id: string) {
    const r = await this.db.supplierSyncRun.findUnique({ where: { id } });
    return r ? toRun(r) : null;
  }
  async list(supplierId: string, limit: number) {
    return (await this.db.supplierSyncRun.findMany({ where: { supplierId }, orderBy: { startedAt: "desc" }, take: limit })).map(toRun);
  }
}

export class PrismaSyncLock implements SyncLock {
  constructor(private db: PrismaClient) {}
  async acquire(supplierId: string, owner: string, ttlMs: number, now: Date) {
    const expiresAt = new Date(now.getTime() + ttlMs);
    try {
      await this.db.supplierSyncLock.create({ data: { supplierId, owner, expiresAt } });
      return true;
    } catch (e) {
      if (!isUnique(e)) throw e;
    }
    // Existe un bloqueo: solo se roba si ha caducado (la actualización condicional es atómica).
    const r = await this.db.supplierSyncLock.updateMany({ where: { supplierId, OR: [{ expiresAt: { lt: now } }, { owner }] }, data: { owner, expiresAt } });
    return r.count === 1;
  }
  async extend(supplierId: string, owner: string, ttlMs: number, now: Date) {
    await this.db.supplierSyncLock.updateMany({ where: { supplierId, owner }, data: { expiresAt: new Date(now.getTime() + ttlMs) } });
  }
  async release(supplierId: string, owner: string) {
    await this.db.supplierSyncLock.deleteMany({ where: { supplierId, owner } });
  }
}

type MaterialRow = Awaited<ReturnType<PrismaClient["canonicalMaterial"]["findFirstOrThrow"]>>;
const toMaterial = (r: MaterialRow): CanonicalMaterial => ({
  id: r.id,
  name: r.name,
  status: r.status as CanonicalMaterial["status"],
  approvedBy: r.approvedBy,
  approvedAt: iso(r.approvedAt),
  favorite: r.favorite,
  selectedForQuotes: r.selectedForQuotes,
  webProductId: r.webProductId,
  category: r.category,
  unit: r.unit,
  notes: r.notes,
  woSku: r.woSku,
  fcReference: r.fcReference,
  skuApprovedBy: r.skuApprovedBy,
  skuApprovedAt: iso(r.skuApprovedAt),
  salePrice: r.salePrice,
  preferredOfferId: r.preferredOfferId,
  createdAt: r.createdAt.toISOString(),
  updatedAt: r.updatedAt.toISOString(),
});

export class PrismaCanonicalMaterialRepository implements CanonicalMaterialRepository {
  constructor(private db: PrismaClient) {}
  async list() {
    return (await this.db.canonicalMaterial.findMany({ orderBy: { name: "asc" } })).map(toMaterial);
  }
  async get(id: string) {
    const r = await this.db.canonicalMaterial.findUnique({ where: { id } });
    return r ? toMaterial(r) : null;
  }
  async save(m: CanonicalMaterial) {
    const data = { name: m.name, status: m.status, approvedBy: m.approvedBy, approvedAt: date(m.approvedAt), favorite: m.favorite, selectedForQuotes: m.selectedForQuotes, webProductId: m.webProductId, category: m.category, unit: m.unit, notes: m.notes, woSku: m.woSku, fcReference: m.fcReference, skuApprovedBy: m.skuApprovedBy, skuApprovedAt: date(m.skuApprovedAt), salePrice: m.salePrice, preferredOfferId: m.preferredOfferId, createdAt: new Date(m.createdAt), updatedAt: new Date(m.updatedAt) };
    return toMaterial(await this.db.canonicalMaterial.upsert({ where: { id: m.id }, create: { id: m.id, ...data }, update: data }));
  }
}

type CategoryRow = Awaited<ReturnType<PrismaClient["supplierCategory"]["findFirstOrThrow"]>>;
const toCategory = (r: CategoryRow): SupplierCategory => ({
  id: r.id,
  supplierId: r.supplierId,
  key: r.key,
  url: r.url,
  parentKey: r.parentKey,
  name: r.name,
  path: r.path as string[],
  depth: r.depth,
  kind: r.kind as SupplierCategory["kind"],
  productCount: r.productCount,
  selected: r.selected,
  discoveredAt: r.discoveredAt.toISOString(),
  lastSeenAt: r.lastSeenAt.toISOString(),
  lastSyncAt: iso(r.lastSyncAt),
  lastRunId: r.lastRunId,
  lastRunStatus: r.lastRunStatus as SupplierCategory["lastRunStatus"],
  createdAt: r.createdAt.toISOString(),
  updatedAt: r.updatedAt.toISOString(),
});
const categoryData = (c: SupplierCategory) => ({
  url: c.url,
  parentKey: c.parentKey,
  name: c.name,
  path: c.path as Json,
  depth: c.depth,
  kind: c.kind,
  productCount: c.productCount,
  selected: c.selected,
  lastSeenAt: new Date(c.lastSeenAt),
  lastSyncAt: date(c.lastSyncAt),
  lastRunId: c.lastRunId,
  lastRunStatus: c.lastRunStatus,
  updatedAt: new Date(c.updatedAt),
});

export class PrismaSupplierCategoryRepository implements SupplierCategoryRepository {
  constructor(private db: PrismaClient) {}
  async list(supplierId: string) {
    return (await this.db.supplierCategory.findMany({ where: { supplierId } })).map(toCategory);
  }
  async get(id: string) {
    const r = await this.db.supplierCategory.findUnique({ where: { id } });
    return r ? toCategory(r) : null;
  }
  async getByKey(supplierId: string, key: string) {
    const r = await this.db.supplierCategory.findUnique({ where: { supplierId_key: { supplierId, key } } });
    return r ? toCategory(r) : null;
  }
  async upsert(supplierId: string, key: string, build: (c: SupplierCategory | null) => SupplierCategory) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const row = await this.db.supplierCategory.findUnique({ where: { supplierId_key: { supplierId, key } } });
      const cat = build(row ? toCategory(row) : null);
      try {
        if (row) return toCategory(await this.db.supplierCategory.update({ where: { id: row.id }, data: categoryData(cat) }));
        return toCategory(await this.db.supplierCategory.create({ data: { id: cat.id, supplierId, key, discoveredAt: new Date(cat.discoveredAt), createdAt: new Date(cat.createdAt), ...categoryData(cat) } }));
      } catch (e) {
        if (!isUnique(e) || attempt === 1) throw e;
      }
    }
    throw new Error("unreachable");
  }
  async update(id: string, fn: (c: SupplierCategory) => SupplierCategory) {
    const row = await this.db.supplierCategory.findUnique({ where: { id } });
    if (!row) throw notFound("Categoría");
    return toCategory(await this.db.supplierCategory.update({ where: { id }, data: categoryData(fn(toCategory(row))) }));
  }
}