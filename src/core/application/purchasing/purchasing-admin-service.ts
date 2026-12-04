/**
 * Casos de uso de la Central de Compras desde el Admin:
 * proveedores, catálogo con filtros/orden/agrupación, favoritos, vínculos con materiales canónicos,
 * comparación de ofertas, historial de precios, exportación JSON e importación de tarifas.
 */
import { AppError, notFound, validation } from "../../domain/shared/errors";
import { normalizeMoney, toCentsRounded } from "../../domain/purchasing/money";
import { hostsForUrl, assertAuthorizedUrl } from "../../domain/purchasing/source-policy";
import {
  NORMALIZED_SCHEMA_VERSION,
  type NormalizedProduct,
} from "../../domain/purchasing/normalized-product";
import {
  SYNC_FREQUENCIES,
  type SupplierCategory,
  type SupplierCompatibility,
  type SupplierStatus,
  type SyncIncident,
  type CanonicalMaterial,
  type PriceHistoryEntry,
  type ProfessionalCost,
  type Supplier,
  type SupplierProduct,
  type SyncFrequency,
  type SyncRun,
} from "../../domain/purchasing/entities";
import { effectivePricing, materialQuoteReadiness, offerReadiness, type Readiness } from "../../domain/purchasing/readiness";
import type { AuditLog, Clock, IdGenerator } from "../ports";
import type {
  CanonicalMaterialRepository,
  SupplierCategoryRepository,
  PriceHistoryRepository,
  SupplierProductRepository,
  SupplierRepository,
  SyncRunRepository,
} from "../ports/purchasing-ports";
import { isRowError, mapTariffRow, type TariffRecord } from "./tariff-import";
import { upsertSnapshot } from "./product-upsert";

/** Definición de un proveedor conocido (se registra una sola vez; lo que el admin edite después se respeta). */
export interface SupplierDefinition {
  slug: string;
  name: string;
  baseUrl: string;
  adapterKey: string;
  allowedHosts: string[];
  imageHosts: string[];
  startUrls: string[];
  syncFrequency: SyncFrequency;
  notes: string;
}

import { PRODUCT_GROUPS, PRODUCT_SORTS, type ProductGroup, type ProductSort } from "../../domain/purchasing/catalog-query";
export { PRODUCT_GROUPS, PRODUCT_SORTS, type ProductGroup, type ProductSort };

export interface ProductQuery {
  supplierId?: string;
  q?: string;
  category?: string;
  species?: string;
  material?: string;
  availability?: string;
  status?: "active" | "absent";
  link?: "linked" | "unlinked";
  canonicalMaterialId?: string;
  favorite?: boolean;
  selected?: boolean;
  approvedForWeb?: boolean;
  priceChanged?: boolean;
  hasPrice?: boolean;
  priceMin?: number;
  priceMax?: number;
  validation?: "valid" | "warnings" | "invalid";
  /** ready = unidad, IVA, precio y vigencia confirmados; unconfirmed = algo por confirmar (no apto para presupuestar solo). */
  readiness?: "ready" | "unconfirmed";
  includeArchived?: boolean;
  sort?: ProductSort;
  dir?: "asc" | "desc";
  group?: ProductGroup;
  page?: number;
  pageSize?: number;
}

export interface ProductCard {
  id: string;
  supplierId: string;
  supplierName: string;
  externalId: string;
  name: string;
  reference: string | null;
  category: string | null;
  categories: string[];
  species: string | null;
  material: string | null;
  price: string | null;
  previousPrice: string | null;
  currency: string | null;
  priceUnit: string | null;
  taxIncluded: boolean | null;
  availability: NormalizedProduct["availability"]["status"];
  availabilityLabel: string | null;
  imageUrl: string | null;
  url: string;
  status: SupplierProduct["status"];
  favorite: boolean;
  selectedForQuotes: boolean;
  approvedForWeb: boolean;
  canonical: { id: string; name: string; woSku: string | null } | null;
  hasProfessionalCost: boolean;
  readiness: Readiness;
  priceStatus: SupplierProduct["priceStatus"];
  /** Unidad / IVA confirmadas por una persona (prevalecen sobre lo publicado). */
  unitConfirmed: boolean;
  taxConfirmed: boolean;
  identifiers: SupplierProduct["identifiers"];
  supplierStatus: SupplierStatus;
  validation: NormalizedProduct["extraction"]["validation"]["status"];
  lastChangedAt: string;
  lastPriceChangeAt: string | null;
  firstSeenAt: string;
  group: string | null;
}

export interface FacetValue {
  value: string;
  count: number;
}

export interface ProductPage {
  items: ProductCard[];
  total: number;
  page: number;
  pageSize: number;
  groups: FacetValue[];
  facets: { categories: FacetValue[]; species: FacetValue[]; materials: FacetValue[]; availability: FacetValue[]; suppliers: { id: string; name: string; count: number }[] };
  priceRange: { min: number | null; max: number | null };
}

export type SupplierRow = Supplier & {
  productCount: number;
  notReadyCount: number;
  categoryCount: number;
  selectedCategoryCount: number;
  lastRun: SyncRun | null;
  needsSpecificAdapter: boolean;
};
export type MaterialRow = CanonicalMaterial & {
  offerCount: number;
  quoteReadiness: Readiness;
  preferredOfferReadiness: Readiness | null;
  identifiers: SupplierProduct["identifiers"] | null;
};
export interface OfferGroup {
  key: string;
  currency: string | null;
  priceUnit: string | null;
  taxIncluded: boolean | null;
  /** false si falta moneda, unidad o IVA: los importes no son comparables y no se marca ninguna como "más barata". */
  comparable: boolean;
  offers: (ProductCard & { cheapest: boolean })[];
}
export type CategoryNode = SupplierCategory & { totalProducts: number; childCount: number };
export interface CategoryTree {
  nodes: CategoryNode[];
  totals: { categories: number; leaves: number; selectedLeaves: number; listedProducts: number; productsToImport: number };
  estimate: { requests: number; minutes: number };
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const priceNumber = (c: ProductCard) => (c.price === null ? null : Number(c.price));

function tally(values: (string | null)[]): FacetValue[] {
  const m = new Map<string, number>();
  for (const v of values) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => a.value.localeCompare(b.value, "es"));
}

export class PurchasingAdminService {
  constructor(
    private readonly suppliers: SupplierRepository,
    private readonly products: SupplierProductRepository,
    private readonly history: PriceHistoryRepository,
    private readonly runs: SyncRunRepository,
    private readonly categories: SupplierCategoryRepository,
    private readonly materials: CanonicalMaterialRepository,
    private readonly audit: AuditLog,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
    private readonly definitions: SupplierDefinition[],
    /** Elige adaptador para una URL nueva (conocido o genérico). */
    private readonly adapterForUrl: (url: string) => string,
  ) {}

  private log(actor: string, action: string, targetId?: string, detail?: string) {
    return this.audit.append({ at: this.clock.now().toISOString(), actor, action, collection: "purchasing", targetId, detail });
  }

  /* ───────────── Proveedores ───────────── */

  /** Registra los proveedores conocidos que aún no existan. No pisa cambios hechos desde el Admin. */
  async ensureRegistered(): Promise<void> {
    const now = this.clock.now().toISOString();
    for (const d of this.definitions) {
      if (await this.suppliers.getBySlug(d.slug)) continue;
      await this.suppliers.save({
        id: this.ids.next("sup"),
        ...d,
        status: "active",
        archivedAt: null,
        discoveredAt: null,
        compatibility: null,
        showImagesInAdmin: true,
        imagesAuthorizedForWeb: false,
        lastSyncAt: null,
        lastSyncStatus: null,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  async listSuppliers(opts: { includeArchived?: boolean } = {}): Promise<SupplierRow[]> {
    await this.ensureRegistered();
    const all = await this.products.list();
    const out: SupplierRow[] = [];
    for (const s of await this.suppliers.list()) {
      if (s.status === "archived" && !opts.includeArchived) continue;
      const [lastRun] = await this.runs.list(s.id, 1);
      const cats = await this.categories.list(s.id);
      const mine = all.filter((p) => p.supplierId === s.id);
      out.push({
        ...s,
        productCount: mine.length,
        notReadyCount: mine.filter((p) => !offerReadiness(p).ready).length,
        categoryCount: cats.length,
        selectedCategoryCount: cats.filter((c) => c.selected).length,
        lastRun: lastRun ?? null,
        needsSpecificAdapter: s.compatibility?.status === "needs_adapter",
      });
    }
    return out.sort((a, b) => a.name.localeCompare(b.name, "es"));
  }

  /** Historial de errores/incidencias del proveedor (de sus últimas ejecuciones). */
  async listIncidents(supplierId: string, limit = 30): Promise<(SyncIncident & { runId: string })[]> {
    const runs = await this.runs.list(supplierId, 20);
    return runs.flatMap((r) => r.incidents.map((i) => ({ ...i, runId: r.id }))).sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
  }

  /** Árbol de categorías descubiertas (vista previa) con totales. */
  async listCategories(supplierId: string): Promise<CategoryTree> {
    const cats = (await this.categories.list(supplierId)).sort((a, b) => a.path.join(">").localeCompare(b.path.join(">"), "es"));
    const nodes: CategoryNode[] = cats.map((c) => ({ ...c, totalProducts: c.productCount ?? 0, childCount: cats.filter((x) => x.parentKey === c.key).length }));
    const byKey = new Map(nodes.map((n) => [n.key, n]));
    for (const n of nodes.filter((x) => x.kind === "branch")) n.totalProducts = nodes.filter((x) => x.kind === "leaf" && this.isDescendant(x, n, byKey)).reduce((s, x) => s + (x.productCount ?? 0), 0);
    const leaves = nodes.filter((n) => n.kind !== "branch");
    const selected = leaves.filter((n) => n.selected);
    const productsToImport = selected.reduce((s, n) => s + (n.productCount ?? 0), 0);
    return {
      nodes,
      totals: { categories: nodes.length, leaves: leaves.length, selectedLeaves: selected.length, listedProducts: leaves.reduce((s, n) => s + (n.productCount ?? 0), 0), productsToImport },
      // Estimación honesta: 1 petición por categoría + 1 por ficha (como mucho), a ≥1 s/petición.
      estimate: { requests: selected.length + productsToImport, minutes: Math.ceil((selected.length + productsToImport) / 60) },
    };
  }

  private isDescendant(x: SupplierCategory, ancestor: SupplierCategory, byKey: Map<string, SupplierCategory>): boolean {
    for (let k = x.parentKey, guard = 0; k && guard < 10; guard++) {
      if (k === ancestor.key) return true;
      k = byKey.get(k)?.parentKey ?? null;
    }
    return false;
  }

  /** Marca/desmarca categorías para importar. Seleccionar una rama selecciona todas sus subcategorías. */
  async selectCategories(supplierId: string, input: { ids: string[]; selected: boolean } | { all: boolean }, actor: string): Promise<CategoryTree> {
    const cats = await this.categories.list(supplierId);
    const byKey = new Map(cats.map((c) => [c.key, c]));
    let targets: SupplierCategory[];
    if ("all" in input) targets = input.all ? cats : cats.filter((c) => c.selected);
    else {
      const picked = cats.filter((c) => input.ids.includes(c.id));
      targets = [...picked, ...cats.filter((c) => picked.some((p) => p.kind === "branch" && this.isDescendant(c, p, byKey)))];
    }
    const value = "all" in input ? input.all : input.selected;
    const now = this.clock.now().toISOString();
    for (const c of new Set(targets)) if (c.selected !== value) await this.categories.update(c.id, (x) => ({ ...x, selected: value, updatedAt: now }));
    await this.log(actor, "supplier.categories.select", supplierId, `${value ? "+" : "-"}${new Set(targets).size}`);
    return this.listCategories(supplierId);
  }

  /** Cambia el estado del proveedor. Pausar y archivar NUNCA borran productos ni historial. */
  async setSupplierStatus(id: string, status: SupplierStatus, actor: string): Promise<Supplier> {
    const s = await this.getSupplier(id);
    if (s.status === status) return s;
    const now = this.clock.now().toISOString();
    const next = await this.suppliers.save({ ...s, status, archivedAt: status === "archived" ? now : null, updatedAt: now });
    await this.log(actor, `supplier.${status === "active" ? "resume" : status === "paused" ? "pause" : "archive"}`, id);
    return next;
  }

  async getSupplier(id: string): Promise<Supplier> {
    const s = await this.suppliers.get(id);
    if (!s) throw notFound("Proveedor");
    return s;
  }

  /**
   * Añade un proveedor nuevo a partir de una URL. El dominio queda autorizado SOLO para ese proveedor.
   * Requiere confirmación explícita de que Wood Origen puede consultar esa web.
   */
  async addSupplier(input: { name?: string; url: string; confirmAuthorized: boolean; compatibility?: SupplierCompatibility }, actor: string): Promise<Supplier> {
    if (!input.confirmAuthorized) throw validation("Confirma que la web permite consultar su catálogo público (términos de uso y robots.txt).");
    let url: URL;
    try {
      url = new URL(input.url);
    } catch {
      throw validation("La URL no es válida");
    }
    if (url.protocol !== "https:") throw validation("Solo se admiten direcciones https");
    const hosts = hostsForUrl(input.url);
    const slug = hosts[0].replace(/\.[a-z]{2,}$/i, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || hosts[0];
    if (await this.suppliers.getBySlug(slug)) throw new AppError("conflict", "Ya existe un proveedor con ese dominio. Añade la URL como categoría de arranque desde su ficha.");
    const now = this.clock.now().toISOString();
    const supplier = await this.suppliers.save({
      id: this.ids.next("sup"),
      slug,
      name: input.name?.trim() || hosts[0],
      baseUrl: `${url.protocol}//${url.host}/`,
      adapterKey: this.adapterForUrl(input.url),
      allowedHosts: hosts,
      imageHosts: [],
      startUrls: [url.toString()],
      status: "active",
      archivedAt: null,
      discoveredAt: null,
      compatibility: input.compatibility ?? null,
      syncFrequency: "manual",
      showImagesInAdmin: true,
      imagesAuthorizedForWeb: false,
      notes: "",
      lastSyncAt: null,
      lastSyncStatus: null,
      createdAt: now,
      updatedAt: now,
    });
    await this.log(actor, "supplier.add", supplier.id, supplier.baseUrl);
    return supplier;
  }

  async updateSupplier(
    id: string,
    patch: Partial<Pick<Supplier, "syncFrequency" | "notes" | "showImagesInAdmin" | "name">> & { startUrls?: string[]; addStartUrl?: string; status?: SupplierStatus },
    actor: string,
  ): Promise<Supplier> {
    const s = await this.getSupplier(id);
    const next: Supplier = { ...s, updatedAt: this.clock.now().toISOString() };
    if (patch.name !== undefined) next.name = patch.name.trim() || s.name;
    if (patch.status !== undefined) {
      next.status = patch.status;
      next.archivedAt = patch.status === "archived" ? next.updatedAt : null;
    }
    if (patch.notes !== undefined) next.notes = patch.notes.slice(0, 2000);
    if (patch.showImagesInAdmin !== undefined) next.showImagesInAdmin = patch.showImagesInAdmin;
    if (patch.syncFrequency !== undefined) {
      if (!SYNC_FREQUENCIES.includes(patch.syncFrequency)) throw validation("Frecuencia no válida");
      next.syncFrequency = patch.syncFrequency;
    }
    const urls = patch.startUrls ?? (patch.addStartUrl ? [...s.startUrls, patch.addStartUrl] : null);
    if (urls) {
      next.startUrls = [...new Set(urls.map((u) => assertAuthorizedUrl(u, s.allowedHosts).toString()))];
    }
    await this.suppliers.save(next);
    await this.log(actor, "supplier.update", id, Object.keys(patch).join(","));
    return next;
  }

  listRuns(supplierId: string, limit = 10): Promise<SyncRun[]> {
    return this.runs.list(supplierId, limit);
  }

  recordSync(actor: string, supplierId: string, runId: string, status: string) {
    return this.log(actor, "supplier.sync", supplierId, `${runId}: ${status}`);
  }

  /* ───────────── Catálogo ───────────── */

  private async cards(supplierId?: string, includeArchived = false): Promise<{ cards: ProductCard[]; suppliers: Supplier[] }> {
    await this.ensureRegistered();
    const [suppliers, products, materials] = await Promise.all([this.suppliers.list(), this.products.list(supplierId ? { supplierId } : undefined), this.materials.list()]);
    const sup = new Map(suppliers.map((s) => [s.id, s]));
    const mat = new Map(materials.map((m) => [m.id, m]));
    const cards = products
      .filter((p) => includeArchived || sup.get(p.supplierId)?.status !== "archived")
      .map((p) => this.toCard(p, sup.get(p.supplierId), p.canonicalMaterialId ? mat.get(p.canonicalMaterialId) : undefined));
    return { cards, suppliers: suppliers.filter((s) => includeArchived || s.status !== "archived") };
  }

  private toCard(p: SupplierProduct, supplier: Supplier | undefined, canonical: CanonicalMaterial | undefined): ProductCard {
    const d = p.data;
    const cats = d.categories.map((c) => c.name);
    const price = d.pricing.supplierPublic;
    const eff = effectivePricing(p);
    const img = d.images[0]?.url ?? null;
    return {
      id: p.id,
      supplierId: p.supplierId,
      supplierName: supplier?.name ?? d.supplier.name,
      externalId: p.externalId,
      name: d.name,
      reference: d.originalReference,
      category: cats.length ? cats[cats.length - 1] : null,
      categories: cats,
      species: d.attributes.species,
      material: d.attributes.material,
      price: price.amount,
      previousPrice: price.previousAmount,
      currency: price.currency,
      priceUnit: eff.priceUnit,
      taxIncluded: eff.taxIncluded,
      availability: d.availability.status,
      availabilityLabel: d.availability.label,
      imageUrl: supplier?.showImagesInAdmin === false ? null : img,
      url: d.url,
      status: p.status,
      favorite: p.favorite,
      selectedForQuotes: p.selectedForQuotes,
      approvedForWeb: p.approvedForWeb,
      canonical: canonical ? { id: canonical.id, name: canonical.name, woSku: canonical.woSku } : null,
      hasProfessionalCost: p.professionalCost !== null,
      readiness: offerReadiness(p),
      priceStatus: p.priceStatus,
      unitConfirmed: eff.unitConfirmed,
      taxConfirmed: eff.taxConfirmed,
      identifiers: p.identifiers,
      supplierStatus: supplier?.status ?? "active",
      validation: d.extraction.validation.status,
      lastChangedAt: p.lastChangedAt,
      lastPriceChangeAt: p.lastPriceChangeAt,
      firstSeenAt: p.firstSeenAt,
      group: null,
    };
  }

  async listProducts(q: ProductQuery = {}): Promise<ProductPage> {
    const { cards, suppliers } = await this.cards(q.supplierId, q.includeArchived);
    const text = q.q ? norm(q.q).split(/\s+/).filter(Boolean) : [];
    const matches = (c: ProductCard, skip?: "category" | "species" | "material" | "availability") => {
      if (text.length) {
        const hay = norm([c.name, c.reference, c.externalId, c.category, c.species, c.material, c.supplierName, c.canonical?.name, c.canonical?.woSku].filter(Boolean).join(" "));
        if (!text.every((t) => hay.includes(t))) return false;
      }
      if (skip !== "category" && q.category && !c.categories.includes(q.category)) return false;
      if (skip !== "species" && q.species && c.species !== q.species) return false;
      if (skip !== "material" && q.material && c.material !== q.material) return false;
      if (skip !== "availability" && q.availability && c.availability !== q.availability) return false;
      if (q.status && c.status !== q.status) return false;
      if (q.link === "linked" && !c.canonical) return false;
      if (q.link === "unlinked" && c.canonical) return false;
      if (q.canonicalMaterialId && c.canonical?.id !== q.canonicalMaterialId) return false;
      if (q.favorite && !c.favorite) return false;
      if (q.selected && !c.selectedForQuotes) return false;
      if (q.approvedForWeb !== undefined && c.approvedForWeb !== q.approvedForWeb) return false;
      if (q.priceChanged && !c.lastPriceChangeAt) return false;
      if (q.hasPrice !== undefined && (c.price !== null) !== q.hasPrice) return false;
      const n = priceNumber(c);
      if (q.priceMin !== undefined && (n === null || n < q.priceMin)) return false;
      if (q.priceMax !== undefined && (n === null || n > q.priceMax)) return false;
      if (q.validation && c.validation !== q.validation) return false;
      if (q.readiness === "ready" && !c.readiness.ready) return false;
      if (q.readiness === "unconfirmed" && c.readiness.ready) return false;
      return true;
    };
    const filtered = cards.filter((c) => matches(c));

    const dir = q.dir === "desc" ? -1 : 1;
    const sort = q.sort ?? "name";
    const byName = (a: ProductCard, b: ProductCard) => a.name.localeCompare(b.name, "es", { numeric: true });
    const cmp = (a: ProductCard, b: ProductCard): number => {
      switch (sort) {
        case "price": {
          const x = priceNumber(a);
          const y = priceNumber(b);
          if (x === null && y === null) return byName(a, b);
          if (x === null) return 1; // sin precio siempre al final
          if (y === null) return -1;
          return (x - y) * dir || byName(a, b);
        }
        case "updated":
          return a.lastChangedAt.localeCompare(b.lastChangedAt) * dir || byName(a, b);
        case "newest":
          return a.firstSeenAt.localeCompare(b.firstSeenAt) * dir || byName(a, b);
        case "price_change":
          return (a.lastPriceChangeAt ?? "").localeCompare(b.lastPriceChangeAt ?? "") * dir || byName(a, b);
        case "supplier":
          return a.supplierName.localeCompare(b.supplierName, "es") * dir || byName(a, b);
        default:
          return byName(a, b) * dir;
      }
    };

    const group = q.group ?? "none";
    const label = (c: ProductCard): string => {
      switch (group) {
        case "supplier": return c.supplierName;
        case "category": return c.category ?? "Sin categoría";
        case "species": return c.species ?? "Sin especie indicada";
        case "material": return c.material ?? "Sin material indicado";
        case "canonical": return c.canonical?.name ?? "Sin vincular";
        case "availability": return { in_stock: "En stock", out_of_stock: "Agotado", coming_soon: "Próximamente", on_request: "Bajo pedido", unknown: "Disponibilidad no indicada" }[c.availability];
        default: return "";
      }
    };
    for (const c of filtered) c.group = group === "none" ? null : label(c);
    filtered.sort((a, b) => (group === "none" ? 0 : (a.group ?? "").localeCompare(b.group ?? "", "es")) || cmp(a, b));

    const pageSize = Math.min(Math.max(q.pageSize ?? 48, 1), 200);
    const page = Math.max(q.page ?? 1, 1);
    const prices = filtered.map(priceNumber).filter((n): n is number => n !== null);
    return {
      items: filtered.slice((page - 1) * pageSize, page * pageSize),
      total: filtered.length,
      page,
      pageSize,
      groups: group === "none" ? [] : tally(filtered.map((c) => c.group)),
      facets: {
        categories: tally(cards.filter((c) => matches(c, "category")).flatMap((c) => (c.category ? [c.category] : []))),
        species: tally(cards.filter((c) => matches(c, "species")).map((c) => c.species)),
        materials: tally(cards.filter((c) => matches(c, "material")).map((c) => c.material)),
        availability: tally(cards.filter((c) => matches(c, "availability")).map((c) => c.availability)),
        suppliers: suppliers.map((s) => ({ id: s.id, name: s.name, count: cards.filter((c) => c.supplierId === s.id).length })),
      },
      priceRange: { min: prices.length ? Math.min(...prices) : null, max: prices.length ? Math.max(...prices) : null },
    };
  }

  async getProductDetail(id: string): Promise<{
    product: SupplierProduct;
    card: ProductCard;
    history: PriceHistoryEntry[];
    equivalents: ProductCard[];
    supplier: Supplier;
  }> {
    const product = await this.products.get(id);
    if (!product) throw notFound("Producto");
    const supplier = await this.getSupplier(product.supplierId);
    const material = product.canonicalMaterialId ? await this.materials.get(product.canonicalMaterialId) : null;
    const card = this.toCard(product, supplier, material ?? undefined);
    const history = (await this.history.listByProduct(id)).sort((a, b) => a.observedAt.localeCompare(b.observedAt));
    return { product, card, history, equivalents: await this.suggestEquivalents(product), supplier };
  }

  /** Sugerencias de ofertas equivalentes de OTROS proveedores (por solape de palabras del nombre). Solo orienta; vincular es decisión humana. */
  private async suggestEquivalents(p: SupplierProduct): Promise<ProductCard[]> {
    const tokens = (s: string) => new Set(norm(s).split(/[^a-z0-9,.x]+/).filter((t) => t.length > 2));
    const mine = tokens(p.data.name);
    const { cards } = await this.cards();
    return cards
      .filter((c) => c.id !== p.id && c.supplierId !== p.supplierId)
      .map((c) => {
        const other = tokens(c.name);
        const inter = [...mine].filter((t) => other.has(t)).length;
        return { c, score: inter / Math.max(1, new Set([...mine, ...other]).size) };
      })
      .filter((x) => x.score >= 0.4)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((x) => x.c);
  }

  async updateProduct(id: string, patch: { favorite?: boolean; selectedForQuotes?: boolean; approvedForWeb?: boolean }, actor: string): Promise<SupplierProduct> {
    const current = await this.products.get(id);
    if (!current) throw notFound("Producto");
    if (patch.approvedForWeb === true) {
      if (!current.canonicalMaterialId) throw validation("Para aprobar la publicación web, vincula antes el producto a un material canónico.");
      if (current.data.extraction.validation.status === "invalid") throw validation("El producto tiene datos inválidos: corrígelo antes de aprobarlo.");
    }
    const now = this.clock.now().toISOString();
    const saved = await this.products.update(id, (c) => ({
      ...c,
      favorite: patch.favorite ?? c.favorite,
      selectedForQuotes: patch.selectedForQuotes ?? c.selectedForQuotes,
      approvedForWeb: patch.approvedForWeb ?? c.approvedForWeb,
      updatedAt: now,
    }));
    await this.log(actor, "product.update", id, JSON.stringify(patch));
    return saved;
  }

  async bulkUpdateProducts(ids: string[], patch: { favorite?: boolean; selectedForQuotes?: boolean }, actor: string): Promise<number> {
    let n = 0;
    for (const id of ids.slice(0, 500)) {
      try {
        await this.updateProduct(id, patch, actor);
        n++;
      } catch (e) {
        if (!(e instanceof AppError)) throw e;
      }
    }
    return n;
  }

  async setProfessionalCost(id: string, input: { amount: string; currency?: string; taxIncluded?: boolean | null; priceUnit?: string | null; note?: string | null } | null, actor: string): Promise<SupplierProduct> {
    let cost: ProfessionalCost | null = null;
    if (input) {
      const amount = normalizeMoney(input.amount);
      if (!amount) throw validation("Importe no válido");
      cost = { amount, currency: input.currency ?? "EUR", taxIncluded: input.taxIncluded ?? null, priceUnit: input.priceUnit ?? null, confirmedAt: this.clock.now().toISOString(), confirmedBy: actor, note: input.note ?? null };
    }
    const saved = await this.products.update(id, (c) => ({ ...c, professionalCost: cost, updatedAt: this.clock.now().toISOString() }));
    await this.log(actor, cost ? "product.cost.set" : "product.cost.clear", id);
    return saved;
  }

  /* ───────────── Materiales canónicos ───────────── */

  async listMaterials(): Promise<MaterialRow[]> {
    const [materials, products] = await Promise.all([this.materials.list(), this.products.list()]);
    return materials
      .map((m) => {
        const offers = products.filter((p) => p.canonicalMaterialId === m.id);
        const preferred = offers.find((p) => p.id === m.preferredOfferId) ?? null;
        return {
          ...m,
          offerCount: offers.length,
          quoteReadiness: materialQuoteReadiness(m),
          preferredOfferReadiness: preferred ? offerReadiness(preferred) : null,
          identifiers: preferred?.identifiers ?? null,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
  }

  /** Crea un material propio PENDIENTE DE APROBACIÓN. Sin SKU ni referencia FC hasta que se aprueben. */
  async createMaterial(input: { name: string; category?: string | null; unit?: string | null; notes?: string; fromProductId?: string }, actor: string): Promise<CanonicalMaterial> {
    const from = input.fromProductId ? await this.products.get(input.fromProductId) : null;
    if (input.fromProductId && !from) throw notFound("Producto");
    const name = (input.name || from?.data.name || "").trim();
    if (!name) throw validation("El material necesita un nombre");
    const now = this.clock.now().toISOString();
    const material = await this.materials.save({
      id: this.ids.next("mat"),
      name: name.slice(0, 160),
      status: "pending_approval",
      approvedBy: null,
      approvedAt: null,
      favorite: false,
      selectedForQuotes: false,
      webProductId: null,
      category: input.category ?? from?.data.categories.at(-1)?.name ?? null,
      // La unidad solo se hereda si la oferta la tiene confirmada o publicada; si no, se deja vacía para que alguien la decida.
      unit: input.unit ?? (from ? effectivePricing(from).priceUnit : null),
      notes: input.notes ?? "",
      woSku: null,
      fcReference: null,
      skuApprovedBy: null,
      skuApprovedAt: null,
      salePrice: null,
      preferredOfferId: from?.id ?? null,
      createdAt: now,
      updatedAt: now,
    });
    if (from) await this.linkProduct(from.id, material.id, actor);
    await this.log(actor, "material.create", material.id, material.name);
    return material;
  }

  async updateMaterial(id: string, patch: { name?: string; category?: string | null; unit?: string | null; notes?: string; salePrice?: string | null; preferredOfferId?: string | null }, actor: string): Promise<CanonicalMaterial> {
    const m = await this.materials.get(id);
    if (!m) throw notFound("Material");
    let salePrice = m.salePrice;
    if (patch.salePrice !== undefined) {
      salePrice = patch.salePrice === null || patch.salePrice === "" ? null : normalizeMoney(patch.salePrice);
      if (patch.salePrice && !salePrice) throw validation("Precio de venta no válido");
    }
    if (patch.preferredOfferId) {
      const offer = await this.products.get(patch.preferredOfferId);
      if (!offer || offer.canonicalMaterialId !== id) throw validation("La oferta preferida debe estar vinculada a este material");
    }
    const saved = await this.materials.save({
      ...m,
      name: patch.name?.trim() ? patch.name.trim().slice(0, 160) : m.name,
      category: patch.category === undefined ? m.category : patch.category,
      unit: patch.unit === undefined ? m.unit : patch.unit,
      notes: patch.notes ?? m.notes,
      salePrice,
      preferredOfferId: patch.preferredOfferId === undefined ? m.preferredOfferId : patch.preferredOfferId,
      updatedAt: this.clock.now().toISOString(),
    });
    await this.log(actor, "material.update", id, Object.keys(patch).join(","));
    return saved;
  }

  /** Aprueba el material propio (nivel 2). No asigna SKU ni publica nada. */
  async approveMaterial(id: string, actor: string): Promise<CanonicalMaterial> {
    const m = await this.materials.get(id);
    if (!m) throw notFound("Material");
    const offers = await this.products.list({ canonicalMaterialId: id });
    const problems: string[] = [];
    if (offers.length === 0) problems.push("vincula al menos una oferta de proveedor");
    if (!m.unit) problems.push("define la unidad comercial");
    if (problems.length) throw validation(`Para aprobar el material: ${problems.join(" y ")}.`);
    const now = this.clock.now().toISOString();
    const saved = await this.materials.save({ ...m, status: "approved", approvedBy: actor, approvedAt: now, updatedAt: now });
    await this.log(actor, "material.approve", id, m.name);
    return saved;
  }

  /** Acciones rápidas: favorito y selección para presupuestar (esta última solo con el material aprobado). */
  async setMaterialFlags(id: string, patch: { favorite?: boolean; selectedForQuotes?: boolean }, actor: string): Promise<CanonicalMaterial> {
    const m = await this.materials.get(id);
    if (!m) throw notFound("Material");
    if (patch.selectedForQuotes === true && m.status !== "approved") throw validation("Aprueba el material antes de seleccionarlo para presupuestar.");
    const saved = await this.materials.save({ ...m, favorite: patch.favorite ?? m.favorite, selectedForQuotes: patch.selectedForQuotes ?? m.selectedForQuotes, updatedAt: this.clock.now().toISOString() });
    await this.log(actor, "material.flags", id, JSON.stringify(patch));
    return saved;
  }

  /** Una persona confirma la unidad, el IVA y/o que la tarifa sigue vigente. Hasta entonces la oferta no sirve para presupuestar. */
  async confirmOfferPricing(productId: string, input: { priceUnit?: string | null; taxIncluded?: boolean | null; priceVerified?: boolean; note?: string | null }, actor: string): Promise<SupplierProduct> {
    const cur = await this.products.get(productId);
    if (!cur) throw notFound("Producto");
    const unit = input.priceUnit === undefined ? (cur.priceConfirmation?.priceUnit ?? null) : (input.priceUnit?.trim().toLowerCase() || null);
    if (unit !== null && !/^[a-z0-9²³./ ]{1,12}$/i.test(unit)) throw validation("Unidad no válida (p. ej. m2, ml, unit)");
    const now = this.clock.now().toISOString();
    const saved = await this.products.update(productId, (c) => ({
      ...c,
      priceConfirmation: {
        priceUnit: unit,
        taxIncluded: input.taxIncluded === undefined ? (c.priceConfirmation?.taxIncluded ?? null) : input.taxIncluded,
        priceVerified: input.priceVerified ?? c.priceConfirmation?.priceVerified ?? false,
        confirmedBy: actor,
        confirmedAt: now,
        note: input.note ?? c.priceConfirmation?.note ?? null,
      },
      updatedAt: now,
    }));
    await this.log(actor, "product.pricing.confirm", productId, JSON.stringify({ unit, tax: input.taxIncluded, verified: input.priceVerified }));
    return saved;
  }

  /** Asignación EXPLÍCITA de SKU Wood Origen y referencia FC. Nunca se generan solos; son identificadores independientes. */
  async approveSku(id: string, input: { woSku: string; fcReference?: string | null }, actor: string): Promise<CanonicalMaterial> {
    const m = await this.materials.get(id);
    if (!m) throw notFound("Material");
    const woSku = input.woSku.trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9._-]{2,39}$/.test(woSku)) throw validation("SKU no válido (3-40 caracteres: letras, números, . _ -)");
    if ((await this.materials.list()).some((o) => o.id !== id && o.woSku === woSku)) throw new AppError("conflict", `El SKU ${woSku} ya está en uso`);
    const fc = input.fcReference?.trim() || null;
    if (fc && (await this.materials.list()).some((o) => o.id !== id && o.fcReference === fc)) throw new AppError("conflict", `La referencia FC ${fc} ya está asignada a otro material`);
    const now = this.clock.now().toISOString();
    const saved = await this.materials.save({ ...m, woSku, fcReference: fc, skuApprovedBy: actor, skuApprovedAt: now, updatedAt: now });
    await this.log(actor, "material.sku.approve", id, woSku);
    return saved;
  }

  async linkProduct(productId: string, materialId: string | null, actor: string): Promise<SupplierProduct> {
    if (materialId && !(await this.materials.get(materialId))) throw notFound("Material");
    const saved = await this.products.update(productId, (c) => ({
      ...c,
      canonicalMaterialId: materialId,
      linkStatus: materialId ? "linked" : "unlinked",
      approvedForWeb: materialId ? c.approvedForWeb : false,
      updatedAt: this.clock.now().toISOString(),
    }));
    await this.log(actor, materialId ? "product.link" : "product.unlink", productId, materialId ?? undefined);
    return saved;
  }

  /**
   * Agrupa ofertas para compararlas. Solo son comparables las que comparten moneda, unidad de precio e IVA
   * Y tienen esos datos confirmados; el resto se muestra aparte, sin elegir "la más barata".
   */
  private groupOffers(offers: ProductCard[]): OfferGroup[] {
    const map = new Map<string, ProductCard[]>();
    for (const o of offers.filter((c) => c.price !== null)) {
      const key = `${o.currency ?? "?"}|${o.priceUnit ?? "?"}|${o.taxIncluded === null ? "?" : o.taxIncluded ? "iva" : "sin-iva"}`;
      map.set(key, [...(map.get(key) ?? []), o]);
    }
    return [...map.entries()].map(([key, list]) => {
      const sorted = [...list].sort((a, b) => (toCentsRounded(a.price) ?? 0) - (toCentsRounded(b.price) ?? 0));
      const first = sorted[0];
      const comparable = first.currency !== null && first.priceUnit !== null && first.taxIncluded !== null;
      const min = toCentsRounded(first.price);
      return {
        key,
        currency: first.currency,
        priceUnit: first.priceUnit,
        taxIncluded: first.taxIncluded,
        comparable,
        offers: sorted.map((o) => ({ ...o, cheapest: comparable && sorted.length > 1 && o.readiness.ready && toCentsRounded(o.price) === min })),
      };
    });
  }

  async compareOffers(materialId: string): Promise<{ material: CanonicalMaterial; groups: OfferGroup[]; withoutPrice: ProductCard[] }> {
    const material = await this.materials.get(materialId);
    if (!material) throw notFound("Material");
    const { cards } = await this.cards();
    const offers = cards.filter((c) => c.canonical?.id === materialId);
    return { material, groups: this.groupOffers(offers), withoutPrice: offers.filter((c) => c.price === null) };
  }

  /** Comparación libre de varias ofertas seleccionadas en el catálogo (aunque aún no estén vinculadas a un material). */
  async compareProducts(ids: string[]): Promise<{ groups: OfferGroup[]; withoutPrice: ProductCard[]; count: number }> {
    const wanted = new Set(ids.slice(0, 40));
    const { cards } = await this.cards(undefined, true);
    const offers = cards.filter((c) => wanted.has(c.id));
    return { groups: this.groupOffers(offers), withoutPrice: offers.filter((c) => c.price === null), count: offers.length };
  }
  /* ───────────── Exportación e importación ───────────── */

  /** Exporta JSON versionado (uso interno: incluye coste profesional confirmado y datos de vínculo). */
  async exportJson(q: ProductQuery = {}): Promise<unknown> {
    const page = await this.listProducts({ ...q, page: 1, pageSize: 200 });
    const ids: string[] = [];
    for (let p = 1; p * 200 - 200 < page.total; p++) ids.push(...(await this.listProducts({ ...q, page: p, pageSize: 200 })).items.map((c) => c.id));
    const materials = new Map((await this.materials.list()).map((m) => [m.id, m]));
    const out: NormalizedProduct[] = [];
    for (const id of ids) {
      const p = await this.products.get(id);
      if (!p) continue;
      const m = p.canonicalMaterialId ? materials.get(p.canonicalMaterialId) : undefined;
      const approved = m?.skuApprovedAt ? m : undefined;
      out.push({
        ...p.data,
        pricing: {
          ...p.data.pricing,
          professionalCost: p.professionalCost
            ? { amount: p.professionalCost.amount, currency: p.professionalCost.currency, taxIncluded: p.professionalCost.taxIncluded, taxRatePct: null, priceUnit: p.professionalCost.priceUnit, confirmedAt: p.professionalCost.confirmedAt, confirmedBy: p.professionalCost.confirmedBy, note: p.professionalCost.note }
            : null,
          woodOrigenSale: m?.salePrice ? { amount: m.salePrice, currency: "EUR", taxIncluded: null, taxRatePct: null, priceUnit: m.unit } : null,
        },
        commercial: { fcReference: approved?.fcReference ?? null, woSku: approved?.woSku ?? null },
      });
    }
    return { schemaVersion: NORMALIZED_SCHEMA_VERSION, exportedAt: this.clock.now().toISOString(), count: out.length, products: out };
  }

  /**
   * Importa una tarifa (filas ya leídas desde JSON/CSV/Excel). Con `dryRun` solo valida.
   * Es la vía de respaldo cuando una web no se puede leer.
   */
  async importTariff(
    supplierId: string,
    rows: TariffRecord[],
    opts: { fileName: string; dryRun: boolean },
    actor: string,
  ): Promise<{ dryRun: boolean; total: number; created: number; updated: number; unchanged: number; costsSet: number; rejected: { row: number; error: string }[] }> {
    const supplier = await this.getSupplier(supplierId);
    if (rows.length > 20000) throw new AppError("payload_too_large", "Máximo 20.000 filas por importación");
    const now = this.clock.now().toISOString();
    const report = { dryRun: opts.dryRun, total: rows.length, created: 0, updated: 0, unchanged: 0, costsSet: 0, rejected: [] as { row: number; error: string }[] };
    const deps = { products: this.products, history: this.history, ids: this.ids };
    for (let i = 0; i < rows.length; i++) {
      const mapped = mapTariffRow(rows[i], i + 2, supplier, now, opts.fileName);
      if (isRowError(mapped)) {
        report.rejected.push(mapped);
        continue;
      }
      const existing = await this.products.getByExternal(supplier.id, mapped.product.externalId);
      const onlyCost = existing && mapped.product.pricing.supplierPublic.amount === null && mapped.cost;
      if (opts.dryRun) {
        if (!existing) report.created++;
        else report.updated++;
        if (mapped.cost) report.costsSet++;
        continue;
      }
      let id: string;
      if (onlyCost) {
        id = existing.id;
        report.updated++;
      } else {
        const r = await upsertSnapshot(deps, { supplierId: supplier.id, data: mapped.product, runId: null, now, source: "import" });
        id = r.product.id;
        if (r.created) report.created++;
        else if (r.changed) report.updated++;
        else report.unchanged++;
      }
      if (mapped.cost) {
        await this.products.update(id, (c) => ({ ...c, professionalCost: { ...mapped.cost!, confirmedAt: now, confirmedBy: actor }, updatedAt: now }));
        report.costsSet++;
      }
    }
    if (!opts.dryRun) await this.log(actor, "tariff.import", supplier.id, `${opts.fileName}: ${report.created} nuevos, ${report.updated} actualizados`);
    return report;
  }
}
