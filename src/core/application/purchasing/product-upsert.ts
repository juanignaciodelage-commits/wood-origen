/**
 * Escritura de productos de proveedor: upsert por (proveedor, id externo), historial de precios
 * y fusión con los campos manuales. Compartido por la sincronización y la importación de tarifas.
 *
 * Garantías:
 *  - Sin duplicados: la clave natural es (supplierId, externalId).
 *  - Nunca se borra nada. Los campos manuales (favorito, vínculo, coste profesional, aprobaciones) se conservan.
 *  - Solo se escribe en tablas de compras: los presupuestos emitidos guardan su propio precio y no se tocan.
 */
import { stableHash, stableStringify } from "../../domain/purchasing/hash";
import { samePrice } from "../../domain/purchasing/money";
import type { NormalizedProduct } from "../../domain/purchasing/normalized-product";
import type { ListingHint, OfferIdentifiers, PriceHistoryEntry, SupplierProduct, SyncChange } from "../../domain/purchasing/entities";
import type { IdGenerator } from "../ports";
import type { PriceHistoryRepository, SupplierProductRepository } from "../ports/purchasing-ports";

export interface UpsertDeps {
  products: SupplierProductRepository;
  history: PriceHistoryRepository;
  ids: IdGenerator;
}

export interface UpsertResult {
  product: SupplierProduct;
  created: boolean;
  changed: boolean;
  priceChanged: boolean;
  change: SyncChange | null;
}

export function contentHash(data: NormalizedProduct): string {
  const clone = { ...data, extraction: { ...data.extraction, extractedAt: "" } };
  return stableHash(stableStringify(clone));
}

function priceEntry(deps: UpsertDeps, p: SupplierProduct, runId: string | null, now: string, previous: string | null, source: PriceHistoryEntry["source"]): PriceHistoryEntry {
  const price = p.data.pricing.supplierPublic;
  return {
    id: deps.ids.next("sph"),
    supplierProductId: p.id,
    runId,
    observedAt: now,
    amount: price.amount,
    previousAmount: previous,
    currency: price.currency,
    taxIncluded: price.taxIncluded,
    priceUnit: price.priceUnit,
    source,
  };
}

export async function upsertSnapshot(
  deps: UpsertDeps,
  input: {
    supplierId: string;
    data: NormalizedProduct;
    runId: string | null;
    now: string;
    source: "sync" | "import";
    /** Estado de la tarifa (por defecto live: leída ahora de la web). Un Excel con tarifa histórica pasa "historic". */
    priceStatus?: SupplierProduct["priceStatus"];
    /** Fecha a la que se refiere el precio (p. ej. "Fecha referencia" del Excel). Es la que se anota en el historial. */
    priceAsOf?: string | null;
    identifiers?: Partial<OfferIdentifiers>;
  },
): Promise<UpsertResult> {
  const { data, runId, now, source } = input;
  const priceStatus = input.priceStatus ?? "live";
  const observedAt = input.priceAsOf ?? now;
  const origin: SupplierProduct["origin"] = source === "import" ? "import" : "web";
  const hash = contentHash(data);
  let previousPrice: string | null = null;
  let hadPrevious = false;
  let changed = false;
  let priceChanged = false;

  const { product, created } = await deps.products.upsert(input.supplierId, data.externalId, (current) => {
    if (!current) {
      return {
        id: deps.ids.next("sprod"),
        supplierId: input.supplierId,
        externalId: data.externalId,
        data,
        contentHash: hash,
        status: "active",
        absentSince: null,
        firstSeenAt: now,
        lastSeenAt: now,
        lastChangedAt: now,
        lastDetailAt: now,
        lastPriceChangeAt: data.pricing.supplierPublic.amount ? now : null,
        lastRunId: runId,
        favorite: false,
        selectedForQuotes: false,
        approvedForWeb: false,
        canonicalMaterialId: null,
        linkStatus: "unlinked",
        professionalCost: null,
        priceStatus,
        priceAsOf: input.priceAsOf ?? null,
        priceConfirmation: null,
        identifiers: { catalogCode: null, fcReference: null, proposedWoSku: null, ...input.identifiers },
        origin,
        createdAt: now,
        updatedAt: now,
      };
    }
    hadPrevious = true;
    previousPrice = current.data.pricing.supplierPublic.amount;
    const ids = { ...current.identifiers, ...Object.fromEntries(Object.entries(input.identifiers ?? {}).filter(([, v]) => v !== null && v !== undefined)) };
    const touched = { ...current, status: "active" as const, absentSince: null, lastSeenAt: now, lastRunId: runId, lastDetailAt: now, identifiers: ids, updatedAt: now };
    // Una lectura web viva sustituye a una tarifa histórica; una importación histórica nunca degrada una lectura viva.
    const status = origin === "web" ? priceStatus : current.priceStatus === "live" && priceStatus !== "live" ? "live" : priceStatus;
    const asOf = origin === "web" ? null : current.priceStatus === "live" ? current.priceAsOf : (input.priceAsOf ?? current.priceAsOf);
    // Una tarifa histórica/sin verificar importada nunca pisa un precio leído ahora de la web.
    if (source === "import" && priceStatus !== "live" && current.priceStatus === "live" && current.origin === "web") return { ...touched, lastDetailAt: current.lastDetailAt };
    if (hash === current.contentHash) return { ...touched, priceStatus: status, priceAsOf: asOf };
    changed = true;
    priceChanged = !samePrice(previousPrice, data.pricing.supplierPublic.amount);
    return { ...touched, data, contentHash: hash, priceStatus: status, priceAsOf: asOf, lastChangedAt: now, lastPriceChangeAt: priceChanged ? now : current.lastPriceChangeAt };
  });

  if (created && data.pricing.supplierPublic.amount !== null) await deps.history.append(priceEntry(deps, product, runId, observedAt, null, source));
  else if (hadPrevious && priceChanged) await deps.history.append(priceEntry(deps, product, runId, observedAt, previousPrice, source));

  const change: SyncChange | null = created
    ? { externalId: data.externalId, name: data.name, type: "new", to: data.pricing.supplierPublic.amount }
    : priceChanged
      ? { externalId: data.externalId, name: data.name, type: "price_change", from: previousPrice, to: data.pricing.supplierPublic.amount }
      : changed
        ? { externalId: data.externalId, name: data.name, type: "updated" }
        : null;
  return { product, created, changed: changed || created, priceChanged, change };
}

/** Refresco ligero desde el listado: solo precio y "visto hoy". No pide la ficha. */
export async function touchFromListing(
  deps: UpsertDeps,
  current: SupplierProduct,
  hint: ListingHint,
  runId: string,
  now: string,
): Promise<UpsertResult> {
  let priceChanged = false;
  const previous = current.data.pricing.supplierPublic.amount;
  const newer = hint.price;
  const updated = await deps.products.update(current.id, (c) => {
    const base = { ...c, status: "active" as const, absentSince: null, lastSeenAt: now, lastRunId: runId, updatedAt: now };
    if (newer === null || samePrice(previous, newer)) return base;
    priceChanged = true;
    const data: NormalizedProduct = {
      ...c.data,
      pricing: { ...c.data.pricing, supplierPublic: { ...c.data.pricing.supplierPublic, amount: newer, previousAmount: previous } },
    };
    return { ...base, data, contentHash: contentHash(data), lastChangedAt: now, lastPriceChangeAt: now };
  });
  if (priceChanged) await deps.history.append(priceEntry(deps, updated, runId, now, previous, "sync"));
  return {
    product: updated,
    created: false,
    changed: priceChanged,
    priceChanged,
    change: priceChanged ? { externalId: current.externalId, name: current.data.name, type: "price_change", from: previous, to: newer } : null,
  };
}
