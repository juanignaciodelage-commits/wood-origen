/**
 * Adaptadores JSON (desarrollo / instalaciones pequeñas) de los puertos de la Central de Compras.
 * Archivos en DATA_DIR/purchasing/*.json con exclusión mutua y escritura atómica (JsonFile).
 */
import path from "node:path";
import type {
  CanonicalMaterial,
  SupplierCategory,
  PriceHistoryEntry,
  Supplier,
  SupplierProduct,
  SyncRun,
} from "../../domain/purchasing/entities";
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
import { JsonFile } from "./json-file";

/** Datos guardados antes de añadir un campo: se completan con valores por defecto al leer (lo guardado siempre prevalece). */
const supplierDefaults = (s: Supplier): Supplier => Object.assign({ status: "active", archivedAt: null, discoveredAt: null, compatibility: null }, s);
const productDefaults = (p: SupplierProduct): SupplierProduct =>
  Object.assign({ priceStatus: "live", priceAsOf: null, priceConfirmation: null, origin: "web" }, p, {
    identifiers: Object.assign({ catalogCode: null, fcReference: null, proposedWoSku: null }, p.identifiers ?? {}),
  });
const materialDefaults = (m: CanonicalMaterial): CanonicalMaterial =>
  Object.assign({ status: "pending_approval", approvedBy: null, approvedAt: null, favorite: false, selectedForQuotes: false, webProductId: null }, m);
const file = <T,>(dir: string, name: string, initial: () => T) => new JsonFile<T>(path.join(dir, "purchasing", `${name}.json`), initial);

export class JsonSupplierRepository implements SupplierRepository {
  private f: JsonFile<Supplier[]>;
  constructor(dir: string) {
    this.f = file<Supplier[]>(dir, "suppliers", () => []);
  }
  async list() {
    return (await this.f.read()).map(supplierDefaults);
  }
  async get(id: string) {
    return (await this.list()).find((s) => s.id === id) ?? null;
  }
  async getBySlug(slug: string) {
    return (await this.list()).find((s) => s.slug === slug) ?? null;
  }
  save(s: Supplier) {
    return this.f.transaction((all) => {
      const i = all.findIndex((x) => x.id === s.id);
      const next = i >= 0 ? all.map((x, n) => (n === i ? s : x)) : [...all, s];
      return { next, result: s };
    });
  }
}

export class JsonSupplierProductRepository implements SupplierProductRepository {
  private f: JsonFile<SupplierProduct[]>;
  constructor(dir: string) {
    this.f = file<SupplierProduct[]>(dir, "supplier-products", () => []);
  }
  async get(id: string) {
    const p = (await this.f.read()).find((p) => p.id === id);
    return p ? productDefaults(p) : null;
  }
  async getByExternal(supplierId: string, externalId: string) {
    const p = (await this.f.read()).find((p) => p.supplierId === supplierId && p.externalId === externalId);
    return p ? productDefaults(p) : null;
  }
  async list(filter: SupplierProductFilter = {}) {
    return (await this.f.read()).map(productDefaults).filter((p) => (!filter.supplierId || p.supplierId === filter.supplierId) && (!filter.canonicalMaterialId || p.canonicalMaterialId === filter.canonicalMaterialId));
  }
  upsert(supplierId: string, externalId: string, build: (c: SupplierProduct | null) => SupplierProduct) {
    return this.f.transaction((all) => {
      const i = all.findIndex((p) => p.supplierId === supplierId && p.externalId === externalId);
      const product = build(i >= 0 ? productDefaults(all[i]) : null);
      return { next: i >= 0 ? all.map((p, n) => (n === i ? product : p)) : [...all, product], result: { product, created: i < 0 } };
    });
  }
  update(id: string, fn: (c: SupplierProduct) => SupplierProduct) {
    return this.f.transaction((all) => {
      const i = all.findIndex((p) => p.id === id);
      if (i < 0) throw notFound("Producto");
      const product = fn(productDefaults(all[i]));
      return { next: all.map((p, n) => (n === i ? product : p)), result: product };
    });
  }
}

export class JsonPriceHistoryRepository implements PriceHistoryRepository {
  private f: JsonFile<PriceHistoryEntry[]>;
  constructor(dir: string) {
    this.f = file<PriceHistoryEntry[]>(dir, "price-history", () => []);
  }
  append(e: PriceHistoryEntry) {
    return this.f.transaction((all) => ({ next: [...all, e], result: undefined }));
  }
  async listByProduct(id: string) {
    return (await this.f.read()).filter((e) => e.supplierProductId === id);
  }
}

export class JsonSyncRunRepository implements SyncRunRepository {
  private f: JsonFile<SyncRun[]>;
  constructor(dir: string) {
    this.f = file<SyncRun[]>(dir, "sync-runs", () => []);
  }
  create(run: SyncRun) {
    return this.f.transaction((all) => ({ next: [...all, run], result: run }));
  }
  save(run: SyncRun) {
    return this.f.transaction((all) => {
      const i = all.findIndex((r) => r.id === run.id);
      return { next: i >= 0 ? all.map((r, n) => (n === i ? run : r)) : [...all, run], result: run };
    });
  }
  async get(id: string) {
    return (await this.f.read()).find((r) => r.id === id) ?? null;
  }
  async list(supplierId: string, limit: number) {
    return (await this.f.read())
      .filter((r) => r.supplierId === supplierId)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .slice(0, limit);
  }
}

interface LockRow {
  supplierId: string;
  owner: string;
  expiresAt: string;
}

/** Bloqueo respaldado en archivo (válido entre procesos gracias a la escritura atómica). */
export class JsonSyncLock implements SyncLock {
  private f: JsonFile<LockRow[]>;
  constructor(dir: string) {
    this.f = file<LockRow[]>(dir, "sync-locks", () => []);
  }
  acquire(supplierId: string, owner: string, ttlMs: number, now: Date) {
    return this.f.transaction((all) => {
      const cur = all.find((l) => l.supplierId === supplierId);
      if (cur && new Date(cur.expiresAt) > now && cur.owner !== owner) return { next: all, result: false };
      const row = { supplierId, owner, expiresAt: new Date(now.getTime() + ttlMs).toISOString() };
      return { next: [...all.filter((l) => l.supplierId !== supplierId), row], result: true };
    });
  }
  extend(supplierId: string, owner: string, ttlMs: number, now: Date) {
    return this.f.transaction((all) => ({
      next: all.map((l) => (l.supplierId === supplierId && l.owner === owner ? { ...l, expiresAt: new Date(now.getTime() + ttlMs).toISOString() } : l)),
      result: undefined,
    }));
  }
  release(supplierId: string, owner: string) {
    return this.f.transaction((all) => ({ next: all.filter((l) => !(l.supplierId === supplierId && l.owner === owner)), result: undefined }));
  }
}

export class JsonCanonicalMaterialRepository implements CanonicalMaterialRepository {
  private f: JsonFile<CanonicalMaterial[]>;
  constructor(dir: string) {
    this.f = file<CanonicalMaterial[]>(dir, "canonical-materials", () => []);
  }
  async list() {
    return (await this.f.read()).map(materialDefaults);
  }
  async get(id: string) {
    return (await this.list()).find((m) => m.id === id) ?? null;
  }
  save(m: CanonicalMaterial) {
    return this.f.transaction((all) => {
      const i = all.findIndex((x) => x.id === m.id);
      return { next: i >= 0 ? all.map((x, n) => (n === i ? m : x)) : [...all, m], result: m };
    });
  }
}

export class JsonSupplierCategoryRepository implements SupplierCategoryRepository {
  private f: JsonFile<SupplierCategory[]>;
  constructor(dir: string) {
    this.f = file<SupplierCategory[]>(dir, "supplier-categories", () => []);
  }
  async list(supplierId: string) {
    return (await this.f.read()).filter((c) => c.supplierId === supplierId);
  }
  async get(id: string) {
    return (await this.f.read()).find((c) => c.id === id) ?? null;
  }
  async getByKey(supplierId: string, key: string) {
    return (await this.f.read()).find((c) => c.supplierId === supplierId && c.key === key) ?? null;
  }
  upsert(supplierId: string, key: string, build: (c: SupplierCategory | null) => SupplierCategory) {
    return this.f.transaction((all) => {
      const i = all.findIndex((c) => c.supplierId === supplierId && c.key === key);
      const cat = build(i >= 0 ? all[i] : null);
      return { next: i >= 0 ? all.map((c, n) => (n === i ? cat : c)) : [...all, cat], result: cat };
    });
  }
  update(id: string, fn: (c: SupplierCategory) => SupplierCategory) {
    return this.f.transaction((all) => {
      const i = all.findIndex((c) => c.id === id);
      if (i < 0) throw notFound("Categoría");
      const cat = fn(all[i]);
      return { next: all.map((c, n) => (n === i ? cat : c)), result: cat };
    });
  }
}