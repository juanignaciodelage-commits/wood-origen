/**
 * Importación del Excel maestro: vista previa (sin escribir) y aplicación.
 *
 * Reglas:
 *  - No duplica. Cada fila se busca primero entre los productos que el proveedor YA tiene (los leídos por el scraper o importados
 *    antes), por este orden: mismo código → misma referencia de proveedor → mismo enlace de producto.
 *  - Si el producto lo leyó el scraper (origen web) se ENRIQUECE: se añaden código de catálogo, FC, SKU WO propuesto, vínculo con el
 *    dossier y la tarifa de referencia del Excel (`identifiers.master`), pero su precio, unidad, IVA y datos publicados NO se tocan.
 *  - Si no existe, se crea como oferta importada (precio histórico o sin verificar, nunca apta para presupuestar hasta confirmarla).
 *  - Los proveedores del Excel se emparejan con los existentes por nombre/dominio (o a mano con `supplierMap`); si no hay pareja se
 *    crean PAUSADOS.
 *  - Hojas: «Catálogo» (principal) manda sobre «Materiales»; «Ofertas» añade alternativas de otros proveedores.
 *  - Nunca se eliminan filas ausentes ni se crean materiales propios, ni se activan favoritos, ni se asignan SKU/FC definitivos.
 *  - Una tarifa histórica nunca pisa un precio leído de la web; el histórico de precios se conserva con su fecha real.
 *  - «Capturas nuevas» (candidatos sin revisar) solo se importan si se pide expresamente.
 *  - Las fotos de origen no se importan (permiso pendiente).
 */
import { AppError } from "../../domain/shared/errors";
import { hostsForUrl } from "../../domain/purchasing/source-policy";
import { samePrice } from "../../domain/purchasing/money";
import { buildNormalized, type NormalizedProduct } from "../../domain/purchasing/normalized-product";
import type { Supplier, SupplierCompatibility, MasterReference, OfferIdentifiers, SupplierProduct } from "../../domain/purchasing/entities";
import { stableStringify } from "../../domain/purchasing/hash";
import { inferAttributes, inferDimensions } from "../../domain/purchasing/infer";
import type { AuditLog, Clock, IdGenerator } from "../ports";
import type { PriceHistoryRepository, SupplierProductRepository, SupplierRepository } from "../ports/purchasing-ports";
import { knownRestrictionFor, restrictionFromStatusText } from "./known-restrictions";
import { EXPECTED_MASTER_FILE, parseWorkbook, supplierSlug, type ParsedOffer, type SheetData, type SheetInspection } from "./master-workbook";
import { contentHash, upsertSnapshot } from "./product-upsert";

export interface MasterImportOptions {
  dryRun: boolean;
  /** Importar también la hoja «Capturas nuevas» (candidatos pendientes de revisión). Por defecto no. */
  includeCaptures?: boolean;
  /**
   * Correspondencia manual «proveedor del Excel (slug) → id de proveedor existente» (o "new" para crear uno aparte).
   * Sin ella, se empareja solo por nombre o dominio.
   */
  supplierMap?: Record<string, string>;
}

export type SupplierMatchKind = "slug" | "name" | "manual" | "new";

export interface MasterSupplierSummary {
  name: string;
  slug: string;
  exists: boolean;
  /** Cómo se ha emparejado con un proveedor ya existente (p. ej. uno creado por el scraper). */
  matchedBy: SupplierMatchKind;
  supplierId: string | null;
  matchedName: string | null;
  offers: number;
  /** Ofertas del Excel que ENRIQUECEN productos que el proveedor ya tenía (leídos por el scraper). */
  enriched: number;
  existingOffers: number;
  sourceUrl: string | null;
  sourceStatus: string | null;
  compatibility: SupplierCompatibility["status"];
}

export interface MasterChange {
  supplier: string;
  externalId: string;
  name: string;
  kind: "new" | "price" | "content" | "enriched";
  from?: string | null;
  to?: string | null;
  /** Producto existente al que se ha vinculado y por qué criterio. */
  linkedTo?: { externalId: string; by: "código" | "referencia" | "enlace" };
}

export interface MasterReport {
  dryRun: boolean;
  fileName: string;
  expectedFile: boolean;
  sheets: SheetInspection[];
  offers: {
    total: number;
    new: number;
    updated: number;
    priceChanges: number;
    unchanged: number;
    /** Ofertas del Excel añadidas a productos ya existentes del proveedor (su precio vivo no se toca). */
    enriched: number;
    rejected: number;
    duplicatesInFile: number;
    possibleDuplicates: number;
    withoutPrice: number;
    withoutUnit: number;
    byPriceStatus: { historic: number; unverified: number };
    notQuoteReady: number;
    /** Filas de «Materiales» ya incluidas en «Catálogo» (no se cuentan dos veces). */
    coveredByCatalog: number;
    /** Filas de «Ofertas» fusionadas en una oferta principal con la misma referencia. */
    mergedAlternatives: number;
  };
  suppliers: MasterSupplierSummary[];
  /** Proveedores ya existentes, para elegir manualmente a cuál se asigna cada proveedor del Excel. */
  existingSuppliers: { id: string; name: string; slug: string }[];
  captures: { total: number; imported: number; note: string };
  favorites: { proposed: number; activated: number };
  changes: MasterChange[];
  rejected: { sheet: string; row: number; error: string }[];
  possibleDuplicates: { supplier: string; externalId: string; sameAs: string; reference: string }[];
  warnings: string[];
}

const slugOf = supplierSlug;
const compact = (s: string) => supplierSlug(s).replace(/-/g, "");
const hostLabel = (url: string): string => {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "").split(".")[0] ?? "";
  } catch {
    return "";
  }
};
/** URL de producto comparable (sin parámetros ni barra final). Una portada (ruta «/») no identifica ningún producto. */
const productUrlKey = (u: string | null | undefined): string | null => {
  try {
    if (!u) return null;
    const x = new URL(u);
    const p = x.pathname.replace(/\/+$/, "");
    return p ? `${x.hostname.toLowerCase().replace(/^www\./, "")}${p.toLowerCase()}` : null;
  } catch {
    return null;
  }
};

const originOf = (u: string | null): string | null => {
  try {
    return u ? new URL(u).origin + "/" : null;
  } catch {
    return null;
  }
};
const validUrl = (u: string | null): string | null => {
  try {
    return u ? new URL(u).toString() : null;
  } catch {
    return null;
  }
};

export class MasterImportService {
  constructor(
    private readonly suppliers: SupplierRepository,
    private readonly products: SupplierProductRepository,
    private readonly history: PriceHistoryRepository,
    private readonly audit: AuditLog,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  /** Solo inspecciona hojas y columnas (no interpreta filas). */
  async inspect(sheets: SheetData[]): Promise<SheetInspection[]> {
    return parseWorkbook(sheets).inspections;
  }

  private buildData(o: ParsedOffer, supplier: { id: string; name: string; baseUrl: string }, now: string, externalId = o.externalId): NormalizedProduct {
    const inferred = inferAttributes(o.name, o.spec);
    const dims = o.dimensions.length ? { label: `${o.dimensions.join("×")} mm`, values: o.dimensions, unit: "mm" as const } : inferDimensions(o.name);
    const specs: NormalizedProduct["specs"] = [];
    const add = (label: string, value: string | null) => value && specs.push({ label, value });
    add("Código de catálogo", o.source === "materials" || o.source === "catalog" ? o.externalId : null);
    add("Notas del catálogo maestro", o.notes);
    add("Condición / paquete", o.condition);
    add("Coste neto observado (sin confirmar)", o.costNet);
    add("Foto de origen", o.imageNote);
    return buildNormalized(
      {
        supplier: { id: supplier.id, name: supplier.name },
        externalId,
        name: o.name,
        url: validUrl(o.url) ?? supplier.baseUrl,
        extraction: { extractedAt: now, source: { kind: "import_file", url: `master-workbook#${o.sheet}`, adapter: "master-workbook", adapterVersion: "1" } },
      },
      {
        originalReference: o.supplierSku,
        description: o.spec,
        categories: [o.family, o.subfamily].filter((n): n is string => Boolean(n)).map((name) => ({ externalId: null, name, url: null })),
        attributes: { ...inferred, material: o.material ?? inferred.material, profile: o.profile ?? inferred.profile },
        dimensions: dims,
        specs,
        commercialUnit: o.unit,
        pricing: {
          supplierPublic: { amount: o.price, currency: o.price ? "EUR" : null, taxIncluded: o.price ? o.taxIncluded : null, taxRatePct: null, priceUnit: o.unit, previousAmount: null },
          professionalCost: null,
          woodOrigenSale: null,
        },
      },
    );
  }

  async run(sheets: SheetData[], fileName: string, opts: MasterImportOptions, actor: string): Promise<MasterReport> {
    if (sheets.length === 0) throw new AppError("validation_error", "El Excel no tiene hojas");
    const parsed = parseWorkbook(sheets);
    const now = this.clock.now().toISOString();
    const allSuppliers = await this.suppliers.list();
    const report: MasterReport = {
      dryRun: opts.dryRun,
      fileName,
      expectedFile: EXPECTED_MASTER_FILE.test(fileName),
      sheets: parsed.inspections,
      offers: { total: 0, new: 0, updated: 0, priceChanges: 0, unchanged: 0, enriched: 0, rejected: parsed.issues.length, duplicatesInFile: 0, possibleDuplicates: 0, withoutPrice: 0, withoutUnit: 0, byPriceStatus: { historic: 0, unverified: 0 }, notQuoteReady: 0, coveredByCatalog: parsed.coveredByCatalog, mergedAlternatives: parsed.mergedAlternatives },
      suppliers: [],
      existingSuppliers: allSuppliers.map((s) => ({ id: s.id, name: s.name, slug: s.slug })),
      captures: { total: parsed.offers.filter((o) => o.source === "captures").length, imported: 0, note: "" },
      favorites: { proposed: 0, activated: 0 },
      changes: [],
      rejected: [...parsed.issues],
      possibleDuplicates: [],
      warnings: [],
    };
    if (!report.expectedFile) report.warnings.push(`El archivo se llama «${fileName}». El esperado es WOOD_ORIGEN_Catalogo_Maestro (.xlsm o .xlsx): confirma que es la versión vigente antes de aplicar.`);
    if (!parsed.inspections.some((i) => i.role === "materials" || i.role === "catalog" || i.role === "alternatives" || i.role === "captures")) {
      report.warnings.push("No se ha reconocido ninguna hoja de materiales (columnas Código, Producto, Precio sin IVA, Proveedor…). Revisa las cabeceras en «Hojas».");
    }
    if (parsed.coveredByCatalog) report.warnings.push(`${parsed.coveredByCatalog} filas de «Materiales» ya están en «Catálogo» y no se cuentan dos veces (manda Catálogo, que es la hoja completa).`);
    report.captures.note = opts.includeCaptures
      ? "Se importan como ofertas SIN VERIFICAR: revisa unidad, precio neto e IVA antes de usarlas."
      : "No se importan (el propio Excel indica que requieren revisión de unidad, precio neto e IVA). Activa «Incluir capturas nuevas» para traerlas como ofertas sin verificar.";

    const wanted = parsed.offers.filter((o) => o.source !== "captures" || opts.includeCaptures);
    report.favorites.proposed = wanted.filter((o) => o.proposedFavorite).length;
    if (report.favorites.proposed) report.warnings.push(`${report.favorites.proposed} filas vienen marcadas como «FAVORITO WO» (propuestos). No se activa ningún favorito: se decide en el catálogo.`);

    // Proveedores
    const info = new Map(parsed.suppliers.map((s) => [slugOf(s.name), s]));
    const bySupplier = new Map<string, ParsedOffer[]>();
    for (const o of wanted) bySupplier.set(slugOf(o.supplierName), [...(bySupplier.get(slugOf(o.supplierName)) ?? []), o]);

    const seenInFile = new Set<string>();
    for (const [slug, offers] of bySupplier) {
      const display = offers[0].supplierName;
      const sheetInfo = info.get(slug);
      const sourceUrl = validUrl(sheetInfo?.url ?? null) ?? offers.map((o) => validUrl(o.url)).find(Boolean) ?? null;
      const { supplier: existing, by: matchedBy } = this.resolveSupplier(slug, display, allSuppliers, opts.supplierMap);
      let supplier: Pick<Supplier, "id" | "name" | "baseUrl"> | null = existing;
      let compat: SupplierCompatibility["status"] = existing?.compatibility?.status ?? "unknown";
      if (!existing) {
        const origin = originOf(sourceUrl);
        let hosts: string[] = [];
        try {
          hosts = origin ? hostsForUrl(origin) : [];
        } catch {
          hosts = [];
        }
        if (!origin || hosts.length === 0) {
          for (const o of offers) report.rejected.push({ sheet: o.sheet, row: o.row, error: `Proveedor «${display}» sin una URL de fuente válida: no se puede crear` });
          report.offers.rejected += offers.length;
          continue;
        }
        const restriction = knownRestrictionFor(new URL(origin).hostname) ?? restrictionFromStatusText(sheetInfo?.status ?? "");
        compat = restriction ? (restriction.status === "blocked" ? "blocked" : "tariff_only") : "unknown";
        if (!opts.dryRun) {
          supplier = await this.suppliers.save({
            id: this.ids.next("sup"),
            slug: this.freeSlug(slug, allSuppliers),
            name: display,
            baseUrl: origin,
            adapterKey: "generic",
            allowedHosts: hosts,
            imageHosts: [],
            startUrls: [sourceUrl ?? origin],
            // Pausado: se crea para conservar sus ofertas importadas; no se sincroniza solo hasta que alguien lo active.
            status: "paused",
            archivedAt: null,
            discoveredAt: null,
            compatibility: { status: compat, detail: restriction?.detail ?? "Importado desde el Excel maestro; la lectura web no se ha probado.", checkedAt: now },
            syncFrequency: "manual",
            showImagesInAdmin: true,
            imagesAuthorizedForWeb: false,
            notes: `Importado desde el Excel maestro. Estado: ${sheetInfo?.status ?? "—"}. Siguiente paso: ${sheetInfo?.next ?? "—"}.`.slice(0, 2000),
            lastSyncAt: null,
            lastSyncStatus: null,
            createdAt: now,
            updatedAt: now,
          });
          allSuppliers.push(supplier as Supplier);
        } else supplier = { id: `new:${slug}`, name: display, baseUrl: origin };
      }
      const sup = supplier!;
      const current = existing ? await this.products.list({ supplierId: existing.id }) : [];
      const idx = indexProducts(current);
      const claimed = new Set<string>();
      const summary: MasterSupplierSummary = {
        name: display,
        slug,
        exists: Boolean(existing),
        matchedBy,
        supplierId: existing?.id ?? null,
        matchedName: existing?.name ?? null,
        offers: offers.length,
        enriched: 0,
        existingOffers: current.length,
        sourceUrl,
        sourceStatus: sheetInfo?.status ?? null,
        compatibility: compat,
      };
      report.suppliers.push(summary);

      for (const o of offers) {
        const key = `${sup.id}::${o.externalId}`;
        report.offers.total++;
        if (seenInFile.has(key)) {
          report.offers.duplicatesInFile++;
          report.rejected.push({ sheet: o.sheet, row: o.row, error: `Código repetido en el archivo: ${o.externalId} (se usa la primera fila)` });
          continue;
        }
        seenInFile.add(key);
        if (o.price === null) report.offers.withoutPrice++;
        if (o.unit === null) report.offers.withoutUnit++;
        report.offers.byPriceStatus[o.priceStatus]++;

        // ¿Ya existe este producto en el proveedor? (leído por el scraper o importado antes)
        const hit = findExisting(idx, o);
        let cur: SupplierProduct | null = null;
        let linkedBy: "código" | "referencia" | "enlace" | null = null;
        if (hit && !claimed.has(hit.product.id)) {
          cur = hit.product;
          linkedBy = hit.by;
          claimed.add(cur.id);
        } else if (hit && hit.by !== "enlace") {
          // Otra fila del Excel ya se ha vinculado a ese producto: no se duplica ni se pisa.
          report.offers.possibleDuplicates++;
          report.possibleDuplicates.push({ supplier: display, externalId: o.externalId, sameAs: hit.product.externalId, reference: o.supplierSku ?? o.externalId });
          continue;
        }

        const master = buildMaster(o, fileName, now);
        const nextIds: OfferIdentifiers = {
          catalogCode: o.source === "materials" || o.source === "catalog" ? o.externalId : null,
          fcReference: o.fcReference,
          proposedWoSku: o.proposedWoSku,
          master,
        };
        // Un producto leído de la web (scraper) se ENRIQUECE: se añaden identificadores y datos del Excel, pero su precio, unidad,
        // IVA y datos publicados no se tocan (el Excel es una referencia, no la fuente de lo publicado).
        if (cur && cur.origin === "web") {
          const changed = identifiersChanged(cur.identifiers, nextIds);
          if (!changed) {
            report.offers.unchanged++;
          } else {
            report.offers.enriched++;
            summary.enriched++;
            if (report.changes.length < 80) report.changes.push({ supplier: display, externalId: o.externalId, name: o.name, kind: "enriched", from: cur.data.pricing.supplierPublic.amount, to: o.price, linkedTo: { externalId: cur.externalId, by: linkedBy! } });
            if (!opts.dryRun) await this.products.update(cur.id, (c) => ({ ...c, identifiers: mergeIdentifiers(c.identifiers, nextIds), updatedAt: now }));
          }
          if (cur.priceConfirmation === null) report.offers.notQuoteReady++;
          continue;
        }

        const data = this.buildData(o, sup, now, cur?.externalId ?? o.externalId);
        let kind: MasterChange["kind"] | "unchanged";
        if (!cur) kind = "new";
        else if (contentHash(data) === cur.contentHash) kind = identifiersChanged(cur.identifiers, nextIds) ? "content" : "unchanged";
        else kind = samePrice(cur.data.pricing.supplierPublic.amount, data.pricing.supplierPublic.amount) ? "content" : "price";

        if (kind === "new") report.offers.new++;
        else if (kind === "unchanged") report.offers.unchanged++;
        else {
          report.offers.updated++;
          if (kind === "price") report.offers.priceChanges++;
        }
        if (kind !== "unchanged" && report.changes.length < 80) {
          report.changes.push({ supplier: display, externalId: o.externalId, name: o.name, kind, from: cur?.data.pricing.supplierPublic.amount ?? null, to: data.pricing.supplierPublic.amount });
        }
        // Las confirmaciones humanas no existen aún en una oferta importada: nunca está lista para presupuestar.
        if (!cur || cur.priceConfirmation === null) report.offers.notQuoteReady++;

        if (!opts.dryRun && sup.id.indexOf("new:") !== 0 && kind !== "unchanged") {
          await upsertSnapshot(
            { products: this.products, history: this.history, ids: this.ids },
            {
              supplierId: sup.id,
              data,
              runId: null,
              now,
              source: "import",
              priceStatus: o.priceStatus,
              priceAsOf: o.asOf,
              identifiers: nextIds,
            },
          );
          if (o.source === "captures") report.captures.imported++;
        }
      }
    }
    if (!opts.dryRun) {
      await this.audit.append({ at: now, actor, action: "master.import", collection: "purchasing", detail: `${fileName}: ${report.offers.new} nuevas, ${report.offers.updated} actualizadas, ${report.offers.enriched} enriquecidas (ya existentes), ${report.offers.unchanged} sin cambios` });
    }
    return report;
  }

  /** Empareja el proveedor del Excel con uno ya existente: asignación manual > mismo slug > mismo nombre o dominio. */
  private resolveSupplier(slug: string, display: string, all: Supplier[], map?: Record<string, string>): { supplier: Supplier | null; by: SupplierMatchKind } {
    const manual = map?.[slug];
    if (manual === "new") return { supplier: null, by: "new" };
    if (manual) {
      const s = all.find((x) => x.id === manual);
      if (s) return { supplier: s, by: "manual" };
    }
    const bySlug = all.find((s) => s.slug === slug);
    if (bySlug) return { supplier: bySlug, by: "slug" };
    const c = compact(display);
    const byName = all.find((s) => compact(s.name) === c || hostLabel(s.baseUrl) === c);
    return byName ? { supplier: byName, by: "name" } : { supplier: null, by: "new" };
  }

  private freeSlug(slug: string, all: Supplier[]): string {
    let candidate = slug;
    for (let n = 2; all.some((s) => s.slug === candidate); n++) candidate = `${slug}-${n}`;
    return candidate;
  }
}

interface ProductIndex {
  byExternal: Map<string, SupplierProduct>;
  byCatalogCode: Map<string, SupplierProduct>;
  byRef: Map<string, SupplierProduct>;
  byUrl: Map<string, SupplierProduct>;
}

function indexProducts(products: SupplierProduct[]): ProductIndex {
  const idx: ProductIndex = { byExternal: new Map(), byCatalogCode: new Map(), byRef: new Map(), byUrl: new Map() };
  for (const p of products) {
    idx.byExternal.set(p.externalId, p);
    if (p.identifiers.catalogCode) idx.byCatalogCode.set(p.identifiers.catalogCode, p);
    if (p.data.originalReference) idx.byRef.set(p.data.originalReference, p);
    const u = productUrlKey(p.data.url);
    if (u && !idx.byUrl.has(u)) idx.byUrl.set(u, p);
  }
  return idx;
}

/** Orden de confianza: mismo código (importación previa) → misma referencia de proveedor → mismo enlace de producto. */
function findExisting(idx: ProductIndex, o: ParsedOffer): { product: SupplierProduct; by: "código" | "referencia" | "enlace" } | null {
  const byCode = idx.byExternal.get(o.externalId) ?? (o.source === "materials" || o.source === "catalog" ? idx.byCatalogCode.get(o.externalId) : undefined);
  if (byCode) return { product: byCode, by: "código" };
  const byRef = o.supplierSku ? idx.byRef.get(o.supplierSku) : undefined;
  if (byRef) return { product: byRef, by: "referencia" };
  const u = productUrlKey(o.url);
  const byUrl = u ? idx.byUrl.get(u) : undefined;
  return byUrl ? { product: byUrl, by: "enlace" } : null;
}

function buildMaster(o: ParsedOffer, fileName: string, now: string): MasterReference {
  return {
    fileName,
    importedAt: now,
    sheet: o.sheet,
    catalogCode: o.source === "materials" || o.source === "catalog" ? o.externalId : null,
    groupCode: o.groupCode,
    equivalence: o.equivalence,
    availability: o.availability,
    amount: o.price,
    taxIncluded: o.price === null ? null : o.taxIncluded,
    unit: o.unit,
    priceState: o.priceStateText,
    asOf: o.asOf,
    family: [o.family, o.subfamily].filter(Boolean).join(" › ") || null,
    dossierLink: o.dossierLink,
    dossierPage: o.dossierPage,
    notes: o.notes,
    proposedFavorite: o.proposedFavorite,
  };
}

/** Compara identificadores ignorando de qué archivo y cuándo se importaron (una reimportación idéntica no cuenta como cambio). */
function identifiersChanged(current: OfferIdentifiers, next: OfferIdentifiers): boolean {
  const norm = (i: OfferIdentifiers) => stableStringify({ ...i, master: i.master ? { ...i.master, fileName: "", importedAt: "" } : null });
  return norm(mergeIdentifiers(current, next)) !== norm(current);
}

function mergeIdentifiers(current: OfferIdentifiers, next: OfferIdentifiers): OfferIdentifiers {
  return { ...current, ...Object.fromEntries(Object.entries(next).filter(([, v]) => v !== null && v !== undefined)) } as OfferIdentifiers;
}
