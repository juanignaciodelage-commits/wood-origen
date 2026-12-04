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
import type { CanonicalMaterial } from "../../domain/purchasing/entities";
import type { AuditLog, Clock } from "../ports";
import type { CanonicalMaterialRepository, SupplierProductRepository, SupplierRepository } from "../ports/purchasing-ports";

/** Lo mínimo que se necesita del gestor de contenido (lo cumple ContentAdminService). */
export interface ProductDraftPort {
  create(collection: "products", input: unknown, actor: string): Promise<{ id: string; status: string }>;
  get(collection: "products", id: string): Promise<{ id: string; status: string }>;
  findDrafts(collection: "products", match: (draft: { internal?: { supplierUrl?: string } }) => boolean): Promise<{ id: string; status: string }[]>;
}

export const MAX_OFFERS_PER_SEND = 200;

export interface OfferSendResult {
  offerId: string;
  name: string;
  outcome: "created" | "existing" | "error";
  productId: string | null;
  message: string | null;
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
   * - Si no, se crea el borrador directo con precio «bajo consulta»: el precio del proveedor nunca pasa a la web.
   * - Idempotente: una oferta ya enviada (misma URL de proveedor en `internal.supplierUrl`) no se duplica.
   * - Nada de texto ni fotos del proveedor en los campos públicos: la descripción y las imágenes las pone una persona.
   */
  async sendOffersToProducts(offerIds: string[], input: { categoryId: string; familyId?: string | null }, actor: string): Promise<OfferSendResult[]> {
    if (!input.categoryId) throw validation("Elige la categoría web de los productos.");
    const ids = [...new Set(offerIds)].slice(0, MAX_OFFERS_PER_SEND);
    if (ids.length === 0) throw validation("Selecciona al menos un producto.");
    const results: OfferSendResult[] = [];
    for (const id of ids) {
      const offer = await this.products.get(id);
      if (!offer) {
        results.push({ offerId: id, name: id, outcome: "error", productId: null, message: "Producto no encontrado" });
        continue;
      }
      try {
        const material = offer.canonicalMaterialId ? await this.materials.get(offer.canonicalMaterialId) : null;
        if (material?.status === "approved") {
          const r = await this.createWebDraft(material.id, input, actor);
          results.push({ offerId: id, name: offer.data.name, outcome: r.existing ? "existing" : "created", productId: r.productId, message: null });
          continue;
        }
        const existing = (await this.drafts.findDrafts("products", (d) => d.internal?.supplierUrl === offer.data.url))[0];
        if (existing) {
          results.push({ offerId: id, name: offer.data.name, outcome: "existing", productId: existing.id, message: null });
          continue;
        }
        const supplier = await this.suppliers.get(offer.supplierId);
        const ref = offer.data.originalReference ?? offer.externalId;
        const nameSlug = slugify(offer.data.name) || "producto";
        const refSlug = slugify(ref);
        const slugs = [nameSlug, `${nameSlug}-${refSlug}`.slice(0, 80), `${nameSlug}-${refSlug}-2`.slice(0, 80), `${nameSlug}-${refSlug}-3`.slice(0, 80)];
        let created: { id: string; status: string } | null = null;
        for (let i = 0; i < slugs.length && !created; i++) {
          try {
            created = await this.drafts.create(
              "products",
              {
                slug: slugs[i],
                name: offer.data.name.slice(0, 100),
                categoryId: input.categoryId,
                familyId: input.familyId ?? null,
                price: { kind: "on_request" },
                internal: {
                  internalCode: material?.woSku ?? "",
                  supplierName: supplier?.name ?? offer.data.supplier.name,
                  supplierRef: ref,
                  supplierUrl: offer.data.url,
                  purchaseCost: null,
                  marginPct: null,
                  privateNotes: "Borrador enviado desde Compras (catálogo de proveedores). Falta: descripción, fotos autorizadas y precio de venta antes de publicar.",
                  internalReviewStatus: "pending",
                  selectedForWeb: false,
                },
              },
              actor,
            );
          } catch (e) {
            if (!(isAppError(e) && e.code === "conflict") || i === slugs.length - 1) throw e;
          }
        }
        await this.log(actor, "offer.webdraft.create", offer.id, created!.id);
        results.push({ offerId: id, name: offer.data.name, outcome: "created", productId: created!.id, message: null });
      } catch (e) {
        if (!isAppError(e)) throw e;
        results.push({ offerId: id, name: offer.data.name, outcome: "error", productId: null, message: e.message });
      }
    }
    return results;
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
