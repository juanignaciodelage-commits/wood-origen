/**
 * Puente entre los tres niveles:
 *   1. Catálogo general de proveedores (ofertas)  →  2. Material propio Wood Origen  →  3. Producto comercial web / presupuesto
 *
 * - Borrador web: se crea SIEMPRE como borrador (nunca se publica), sin costes ni notas internas ni datos de proveedor en
 *   los campos públicos. El proveedor y su referencia van en `internal.*`, que la proyección pública jamás expone.
 * - Línea de presupuesto: solo con material aprobado + seleccionado + precio de venta y unidad definidos. Nunca usa una oferta
 *   con unidad/IVA/precio sin confirmar para calcular importes.
 */
import { AppError, isAppError, notFound, validation } from "../../domain/shared/errors";
import { fromCents, toCents } from "../../domain/shared/price";
import { effectivePricing, materialQuoteReadiness, offerReadiness, quoteLineUnit, webPriceUnit } from "../../domain/purchasing/readiness";
import { toCentsRounded } from "../../domain/purchasing/money";
import type { CanonicalMaterial, Supplier, SupplierProduct } from "../../domain/purchasing/entities";
import { DEFAULT_MARGIN_PCT, marginToBasisPoints, offerToWebDraft } from "../../domain/purchasing/web-draft";
import type { AuditLog, Clock } from "../ports";
import type { CanonicalMaterialRepository, ImageFetcher, SupplierProductRepository, SupplierRepository } from "../ports/purchasing-ports";

/** Lo mínimo que se necesita del gestor de contenido (lo cumple ContentAdminService). */
export interface ProductDraftPort {
  create(collection: "products", input: unknown, actor: string): Promise<{ id: string; status: string }>;
  get(collection: "products", id: string): Promise<{ id: string; status: string }>;
  saveDraft(collection: "products", id: string, input: unknown, expectedRevision: number, actor: string): Promise<unknown>;
  findDrafts(collection: "products", match: (draft: { internal?: { supplierUrl?: string } }) => boolean): Promise<{ id: string; status: string; revision: number; draft: Record<string, unknown> }[]>;
}

/** Copia de imágenes a la biblioteca de medios (la cumple MediaAdminService + SafeFetcher). */
export interface OfferImageImport {
  fetcherFor(hosts: string[]): ImageFetcher;
  media: { upload(file: { bytes: Uint8Array; originalName: string; alt?: string }, actor: string): Promise<{ id: string }> };
}

export const MAX_OFFERS_PER_SEND = 200;

export interface OfferSendResult {
  offerId: string;
  name: string;
  outcome: "created" | "updated" | "existing" | "error";
  productId: string | null;
  message: string | null;
  /** Se calculó precio de venta público (si no, queda «bajo consulta» y el coste va solo a la ficha interna). */
  priced: boolean;
  imagesSaved: number;
  imagesFailed: number;
}

/** Lo mínimo que se necesita de Mi Taller (lo cumple BackofficeService). */
export interface EstimateDraftPort {
  createEstimate(data: Record<string, unknown>, lineItems: Record<string, unknown>[], actor: string): Promise<{ id: string; estimateNumber: string; status: string; totalAmount: string }>;
}

export interface QuoteLine {
  materialId: string;
  woSku: string | null;
  concept: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  subtotalAmount: string;
  /** Coste unitario SOLO si hay un coste profesional confirmado en la misma unidad. Si no, null (nunca se estima). */
  unitCost: string | null;
  costIssues: string[];
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const two = (cents: number) => fromCents(cents);

export class MaterialBridgeService {
  constructor(
    private readonly materials: CanonicalMaterialRepository,
    private readonly products: SupplierProductRepository,
    private readonly suppliers: SupplierRepository,
    private readonly drafts: ProductDraftPort,
    private readonly estimates: EstimateDraftPort,
    private readonly audit: AuditLog,
    private readonly clock: Clock,
    private readonly images?: OfferImageImport,
  ) {}

  private log(actor: string, action: string, targetId: string, detail?: string) {
    return this.audit.append({ at: this.clock.now().toISOString(), actor, action, collection: "purchasing", targetId, detail });
  }

  /* ───────────── Nivel 3: borrador de producto web ───────────── */

  async createWebDraft(materialId: string, input: { categoryId: string; familyId?: string | null }, actor: string): Promise<{ productId: string; status: string; existing: boolean }> {
    const m = await this.materials.get(materialId);
    if (!m) throw notFound("Material");
    if (m.status !== "approved") throw validation("Solo se puede crear un borrador web desde un material APROBADO.");
    if (!input.categoryId) throw validation("Elige la categoría web del producto.");

    if (m.webProductId) {
      try {
        const cur = await this.drafts.get("products", m.webProductId);
        return { productId: cur.id, status: cur.status, existing: true };
      } catch (e) {
        if (!(e instanceof AppError && e.code === "not_found")) throw e;
        // el borrador se eliminó: se crea otro
      }
    }

    const offer = (m.preferredOfferId ? await this.products.get(m.preferredOfferId) : null) ?? (await this.products.list({ canonicalMaterialId: m.id }))[0] ?? null;
    const supplier = offer ? await this.suppliers.get(offer.supplierId) : null;
    const unit = webPriceUnit(m.unit);
    const sale = m.salePrice ? fromCents(toCentsRounded(m.salePrice) ?? 0) : null;
    // El precio web es el de VENTA de Wood Origen, nunca el del proveedor ni su coste. Sin precio o sin unidad exacta: bajo consulta.
    const price = sale && unit ? { kind: "exact", amount: sale, unit, taxIncluded: null, indicative: true, conditions: "Precio orientativo pendiente de revisión antes de publicar." } : { kind: "on_request" };

    const base = slugify(m.woSku ? `${m.name} ${m.woSku}` : m.name) || "material";
    let created: { id: string; status: string } | null = null;
    for (let i = 0; i < 4 && !created; i++) {
      try {
        created = await this.drafts.create(
          "products",
          {
            slug: i === 0 ? base : `${base}-${i + 1}`,
            name: m.name.slice(0, 100),
            categoryId: input.categoryId,
            familyId: input.familyId ?? null,
            price,
            // Solo backend: nunca se proyecta al público. Sin coste de compra.
            internal: {
              internalCode: m.woSku ?? "",
              supplierName: supplier?.name ?? "",
              supplierRef: offer?.data.originalReference ?? offer?.externalId ?? "",
              supplierUrl: offer?.data.url ?? "",
              purchaseCost: null,
              marginPct: null,
              privateNotes: `Borrador generado desde el material «${m.name}»${m.fcReference ? ` (FC ${m.fcReference})` : ""}. Revisar descripción, fotos autorizadas y precio antes de publicar.`,
              internalReviewStatus: "pending",
              selectedForWeb: false,
            },
          },
          actor,
        );
      } catch (e) {
        if (!(e instanceof AppError && e.code === "conflict") || i === 3) throw e;
      }
    }
    await this.materials.save({ ...m, webProductId: created!.id, updatedAt: this.clock.now().toISOString() });
    await this.log(actor, "material.webdraft.create", m.id, created!.id);
    return { productId: created!.id, status: created!.status, existing: false };
  }

  /**
   * Atajo nivel 1 → 3: manda ofertas del catálogo de proveedores a Productos como BORRADOR (nunca publica).
   * - Si la oferta ya está vinculada a un material APROBADO, se usa su flujo normal (precio de venta, SKU).
   * - Si no, se crea el borrador directo con todos los datos de la oferta (ver `offerToWebDraft`): descripción, especificaciones,
   *   variantes, imágenes (copiadas a la biblioteca de medios) y precio de venta = coste × (1 + margen) solo si el coste es fiable.
   *   El coste del proveedor va a `internal.purchaseCost` (nunca público).
   * - Idempotente: una oferta ya enviada (misma URL de proveedor en `internal.supplierUrl`) no se duplica. Si su borrador sigue
   *   sin tocar (revisión 1, nunca editado ni publicado) se COMPLETA con los datos nuevos; si una persona ya lo editó, no se pisa.
   */
  async sendOffersToProducts(offerIds: string[], input: { categoryId: string; familyId?: string | null; marginPct?: number; assumeUnit?: string | null }, actor: string): Promise<OfferSendResult[]> {
    if (!input.categoryId) throw validation("Elige la categoría web de los productos.");
    const marginPct = input.marginPct ?? DEFAULT_MARGIN_PCT;
    if (marginToBasisPoints(marginPct) === null) throw validation("Margen no válido (entre 0 y 500 %).");
    const assumeUnit = input.assumeUnit ? webPriceUnit(input.assumeUnit) : null;
    if (input.assumeUnit && !assumeUnit) throw validation("Unidad de precio no válida.");
    const ids = [...new Set(offerIds)].slice(0, MAX_OFFERS_PER_SEND);
    if (ids.length === 0) throw validation("Selecciona al menos un producto.");
    const fetchers = new Map<string, ImageFetcher>();
    const results: OfferSendResult[] = [];
    for (const id of ids) {
      const offer = await this.products.get(id);
      if (!offer) {
        results.push({ offerId: id, name: id, outcome: "error", productId: null, message: "Producto no encontrado", priced: false, imagesSaved: 0, imagesFailed: 0 });
        continue;
      }
      const base = { offerId: id, name: offer.data.name, priced: false, imagesSaved: 0, imagesFailed: 0 };
      try {
        const material = offer.canonicalMaterialId ? await this.materials.get(offer.canonicalMaterialId) : null;
        if (material?.status === "approved") {
          const r = await this.createWebDraft(material.id, input, actor);
          results.push({ ...base, outcome: r.existing ? "existing" : "created", productId: r.productId, message: null });
          continue;
        }
        const existing = (await this.drafts.findDrafts("products", (d) => d.internal?.supplierUrl === offer.data.url))[0];
        const untouched = existing && existing.status === "draft" && existing.revision === 1;
        if (existing && !untouched) {
          results.push({ ...base, outcome: "existing", productId: existing.id, message: null });
          continue;
        }

        const supplier = await this.suppliers.get(offer.supplierId);
        const fields = offerToWebDraft(offer, { supplierName: supplier?.name ?? offer.data.supplier.name, woSku: material?.woSku ?? null, marginPct, assumeUnit });
        const media = await this.importImages(offer, supplier, fields.imageUrls, fetchers, actor);
        const content = {
          name: fields.name,
          description: fields.description,
          specs: fields.specs,
          variants: fields.variants,
          price: fields.price,
          heroImageId: media.ids[0] ?? null,
          galleryIds: media.ids.slice(1),
          internal: fields.internal,
        };
        const common = { ...base, priced: fields.price.kind === "exact", imagesSaved: media.ids.length, imagesFailed: media.failed };

        if (existing) {
          await this.drafts.saveDraft("products", existing.id, { ...existing.draft, ...content }, existing.revision, actor);
          await this.log(actor, "offer.webdraft.update", offer.id, existing.id);
          results.push({ ...common, outcome: "updated", productId: existing.id, message: null });
          continue;
        }

        const nameSlug = slugify(offer.data.name) || "producto";
        const refSlug = slugify(fields.internal.supplierRef);
        const slugs = [nameSlug, `${nameSlug}-${refSlug}`.slice(0, 80), `${nameSlug}-${refSlug}-2`.slice(0, 80), `${nameSlug}-${refSlug}-3`.slice(0, 80)];
        let created: { id: string; status: string } | null = null;
        for (let i = 0; i < slugs.length && !created; i++) {
          try {
            created = await this.drafts.create("products", { slug: slugs[i], categoryId: input.categoryId, familyId: input.familyId ?? null, ...content }, actor);
          } catch (e) {
            if (!(isAppError(e) && e.code === "conflict") || i === slugs.length - 1) throw e;
          }
        }
        await this.log(actor, "offer.webdraft.create", offer.id, created!.id);
        results.push({ ...common, outcome: "created", productId: created!.id, message: null });
      } catch (e) {
        if (!isAppError(e)) throw e;
        results.push({ ...base, outcome: "error", productId: null, message: e.message });
      }
    }
    return results;
  }

  /** Copia las imágenes de la oferta a la biblioteca de medios. Un fallo en una imagen no impide crear el borrador. */
  private async importImages(offer: SupplierProduct, supplier: Supplier | null, urls: string[], fetchers: Map<string, ImageFetcher>, actor: string): Promise<{ ids: string[]; failed: number }> {
    const out = { ids: [] as string[], failed: 0 };
    if (!this.images || urls.length === 0 || !supplier) return out;
    let fetcher = fetchers.get(supplier.id);
    if (!fetcher) {
      fetcher = this.images.fetcherFor([...supplier.allowedHosts, ...supplier.imageHosts]);
      fetchers.set(supplier.id, fetcher);
    }
    for (const url of urls) {
      try {
        const img = await fetcher.getImage(url);
        const alt = offer.data.images.find((i) => i.url === url)?.alt ?? offer.data.name;
        const asset = await this.images.media.upload({ bytes: img.bytes, originalName: decodeURIComponent(new URL(img.url).pathname.split("/").pop() || "imagen"), alt: alt.slice(0, 200) }, actor);
        out.ids.push(asset.id);
      } catch {
        out.failed++;
      }
    }
    return out;
  }

  /* ───────────── Nivel 2 → Mi Taller: líneas de presupuesto ───────────── */

  async buildQuoteLine(materialId: string, quantity: string): Promise<QuoteLine> {
    const m = await this.materials.get(materialId);
    if (!m) throw notFound("Material");
    return this.lineFor(m, quantity);
  }

  private async lineFor(m: CanonicalMaterial, quantity: string): Promise<QuoteLine> {
    const ready = materialQuoteReadiness(m);
    if (!m.selectedForQuotes) ready.issues.unshift("El material no está seleccionado para presupuestar");
    if (!ready.ready || !m.selectedForQuotes) throw validation(`«${m.name}» no se puede presupuestar todavía: ${[...new Set(ready.issues)].join("; ")}.`);
    if (!/^\d{1,7}(\.\d{1,2})?$/.test(quantity) || toCents(quantity) <= 0) throw validation("Cantidad no válida (número positivo, máx. 2 decimales)");
    const unitPrice = fromCents(toCentsRounded(m.salePrice!) ?? 0);
    const subtotal = Math.round((toCents(quantity) * toCents(unitPrice)) / 100);

    // Coste: solo con coste profesional CONFIRMADO en la misma unidad que el material y una oferta lista.
    const costIssues: string[] = [];
    let unitCost: string | null = null;
    const offer = m.preferredOfferId ? await this.products.get(m.preferredOfferId) : null;
    if (!offer) costIssues.push("Sin oferta preferida: no se calcula el coste");
    else {
      const r = offerReadiness(offer);
      if (!r.ready) costIssues.push(`Oferta preferida no apta: ${r.issues.join(", ")}`);
      const eff = effectivePricing(offer);
      if (!offer.professionalCost) costIssues.push("Sin coste profesional confirmado");
      else if ((offer.professionalCost.priceUnit ?? eff.priceUnit) !== m.unit) costIssues.push("La unidad del coste no coincide con la del material");
      else if (r.ready) unitCost = fromCents(toCentsRounded(offer.professionalCost.amount) ?? 0);
    }
    return {
      materialId: m.id,
      woSku: m.woSku,
      concept: `${m.woSku ? `[${m.woSku}] ` : ""}${m.name}`.slice(0, 400),
      quantity,
      unit: quoteLineUnit(m.unit!),
      unitPrice,
      subtotalAmount: two(subtotal),
      unitCost,
      costIssues,
    };
  }

  /**
   * Crea un presupuesto en BORRADOR con las partidas. Nunca modifica presupuestos existentes ni emitidos.
   * El coste estimado solo se rellena si TODAS las partidas tienen coste confirmado.
   */
  async createDraftEstimate(input: { customerId: string; items: { materialId: string; quantity: string }[]; note?: string }, actor: string) {
    if (input.items.length === 0) throw validation("Añade al menos una partida");
    const lines: QuoteLine[] = [];
    for (const it of input.items) lines.push(await this.buildQuoteLine(it.materialId, it.quantity));
    const subtotal = lines.reduce((s, l) => s + toCents(l.subtotalAmount), 0);
    const tax = Math.round(subtotal * 0.21);
    const allCosted = lines.every((l) => l.unitCost !== null);
    const cost = allCosted ? lines.reduce((s, l) => s + Math.round((toCents(l.quantity) * toCents(l.unitCost!)) / 100), 0) : null;
    const now = this.clock.now();
    const number = `PRE-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const estimate = await this.estimates.createEstimate(
      {
        customerId: input.customerId,
        estimateNumber: number,
        subtotalAmount: two(subtotal),
        discountAmount: "0",
        discountPercent: "0",
        taxableAmount: two(subtotal),
        taxRate: "21",
        taxAmount: two(tax),
        totalAmount: two(subtotal + tax),
        estimatedCost: cost === null ? null : two(cost),
        marginAmount: cost === null ? null : two(subtotal - cost),
        status: "draft",
        source: "manual",
        customNotes: input.note ?? "",
        internalNotes: "Borrador generado desde la Central de Compras (materiales propios aprobados).",
      },
      lines.map((l) => ({ productId: null, variantId: null, concept: l.concept, quantity: l.quantity, unit: l.unit, unitPrice: l.unitPrice, discountPercent: "0", discountAmount: null, subtotalAmount: l.subtotalAmount })),
      actor,
    );
    await this.log(actor, "material.estimate.draft", estimate.id, `${lines.length} partidas`);
    return { estimate, lines };
  }
}
