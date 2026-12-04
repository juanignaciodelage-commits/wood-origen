/**
 * Puertos de la Central de Compras. Dominio/aplicación solo conocen estas interfaces;
 * los adaptadores concretos (JSON, Prisma, HTTP) se conectan en container.ts.
 */
import type {
  CanonicalMaterial,
  SupplierCategory,
  ListingHint,
  PriceHistoryEntry,
  Supplier,
  SupplierProduct,
  SyncRun,
} from "../../domain/purchasing/entities";
import type { NormalizedProduct } from "../../domain/purchasing/normalized-product";

export interface SupplierRepository {
  list(): Promise<Supplier[]>;
  get(id: string): Promise<Supplier | null>;
  getBySlug(slug: string): Promise<Supplier | null>;
  save(supplier: Supplier): Promise<Supplier>;
}

export interface SupplierProductFilter {
  supplierId?: string;
  canonicalMaterialId?: string;
}

export interface SupplierProductRepository {
  get(id: string): Promise<SupplierProduct | null>;
  getByExternal(supplierId: string, externalId: string): Promise<SupplierProduct | null>;
  list(filter?: SupplierProductFilter): Promise<SupplierProduct[]>;
  /**
   * Upsert por (supplierId, externalId): `build` recibe el registro actual (o null) y devuelve el nuevo.
   * Garantiza que no se crean duplicados.
   */
  upsert(
    supplierId: string,
    externalId: string,
    build: (current: SupplierProduct | null) => SupplierProduct,
  ): Promise<{ product: SupplierProduct; created: boolean }>;
  update(id: string, fn: (current: SupplierProduct) => SupplierProduct): Promise<SupplierProduct>;
}

export interface PriceHistoryRepository {
  append(entry: PriceHistoryEntry): Promise<void>;
  listByProduct(supplierProductId: string): Promise<PriceHistoryEntry[]>;
}

export interface SyncRunRepository {
  create(run: SyncRun): Promise<SyncRun>;
  save(run: SyncRun): Promise<SyncRun>;
  get(id: string): Promise<SyncRun | null>;
  /** Ejecuciones más recientes primero. */
  list(supplierId: string, limit: number): Promise<SyncRun[]>;
}

export interface SupplierCategoryRepository {
  list(supplierId: string): Promise<SupplierCategory[]>;
  get(id: string): Promise<SupplierCategory | null>;
  getByKey(supplierId: string, key: string): Promise<SupplierCategory | null>;
  /** Upsert por (supplierId, key): descubrir de nuevo no duplica ni pierde la selección. */
  upsert(supplierId: string, key: string, build: (current: SupplierCategory | null) => SupplierCategory): Promise<SupplierCategory>;
  update(id: string, fn: (current: SupplierCategory) => SupplierCategory): Promise<SupplierCategory>;
}

/** Bloqueo de ejecuciones simultáneas por proveedor. */
export interface SyncLock {
  /** true si se obtuvo; false si otro propietario lo tiene vigente. Un bloqueo caducado se puede robar. */
  acquire(supplierId: string, owner: string, ttlMs: number, now: Date): Promise<boolean>;
  extend(supplierId: string, owner: string, ttlMs: number, now: Date): Promise<void>;
  release(supplierId: string, owner: string): Promise<void>;
}

export interface CanonicalMaterialRepository {
  list(): Promise<CanonicalMaterial[]>;
  get(id: string): Promise<CanonicalMaterial | null>;
  save(material: CanonicalMaterial): Promise<CanonicalMaterial>;
}

/* ───────────── Lectura de webs ───────────── */

export type AccessErrorKind = "blocked" | "robots" | "rate_limited" | "unauthorized_domain" | "network" | "http" | "timeout";

/** Error de acceso a la fuente. `blocked`, `robots` y `unauthorized_domain` detienen la ejecución: nunca se eluden. */
export class SupplierAccessError extends Error {
  constructor(
    public readonly kind: AccessErrorKind,
    message: string,
    public readonly url: string | null = null,
    public readonly status: number | null = null,
    public readonly retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "SupplierAccessError";
  }
  /** Reintentable sin riesgo (fallos transitorios). */
  get retryable(): boolean {
    return this.kind === "network" || this.kind === "timeout" || (this.kind === "http" && (this.status ?? 0) >= 500);
  }
  /** Debe parar toda la ejecución. */
  get fatal(): boolean {
    return this.kind === "blocked" || this.kind === "robots" || this.kind === "unauthorized_domain" || this.kind === "rate_limited";
  }
}

export const isAccessError = (e: unknown): e is SupplierAccessError =>
  typeof e === "object" && e !== null && (e as { name?: string }).name === "SupplierAccessError";

export interface FetchedPage {
  url: string;
  status: number;
  contentType: string;
  body: string;
}

export interface HttpFetcher {
  get(url: string): Promise<FetchedPage>;
}

export interface FetchedImage {
  url: string;
  contentType: string;
  bytes: Uint8Array;
}

/** Descarga imágenes de proveedores con las mismas protecciones que `HttpFetcher`. */
export interface ImageFetcher {
  getImage(url: string): Promise<FetchedImage>;
}

export interface CategoryPage {
  title: string | null;
  subcategories: { url: string; name: string; externalId: string | null }[];
  items: { url: string; externalId: string; hint: ListingHint }[];
  /** Siguiente página si el proveedor pagina en servidor; null si no. */
  nextPageUrl: string | null;
}

export interface AdapterContext {
  fetcher: HttpFetcher;
  supplier: { id: string; name: string; baseUrl: string };
  now(): Date;
}

/** Interfaz común: un adaptador por proveedor. */
export interface SupplierAdapter {
  readonly key: string;
  readonly version: string;
  /** Clave estable de una categoría (p. ej. el id numérico de la URL). Si no existe, se usa la URL. */
  categoryKey?(url: string): string | null;
  /** ¿Esta página es un listado (categoría) o una ficha? Permite arrancar desde cualquier URL. */
  detectKind(url: string, html: string): "category" | "product" | "unknown";
  readCategory(url: string, html: string, ctx: AdapterContext): CategoryPage;
  readProduct(url: string, html: string, categoryPath: string[], ctx: AdapterContext, hint?: ListingHint): NormalizedProduct;
}
