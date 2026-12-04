/**
 * Traduce una oferta de proveedor (nivel 1) a los datos de un borrador de producto web (nivel 3).
 * Función pura: no accede a nada externo. Reglas:
 *  - El precio del proveedor es un COSTE: va a `internal.purchaseCost` (solo backend, nunca público).
 *  - El precio público es de VENTA = coste × (1 + margen) y solo se calcula si el coste es fiable
 *    (importe, moneda EUR, unidad equivalente y IVA conocidos, tarifa verificada). Si no, queda «bajo consulta».
 *  - Todo es orientativo y sigue siendo borrador: una persona revisa antes de publicar.
 */
import type { SupplierProduct } from "./entities";
import { toCentsRounded } from "./money";
import { effectivePricing, offerReadiness, webPriceUnit } from "./readiness";
import { fromCents } from "../shared/price";

type PriceUnit = NonNullable<ReturnType<typeof webPriceUnit>>;

export interface WebDraftPrice {
  kind: "exact" | "on_request";
  amount?: string;
  unit?: PriceUnit;
  taxIncluded?: boolean | null;
  indicative?: boolean;
  conditions?: string;
}

export interface WebDraftVariant {
  id: string;
  name: string;
  attributes: { label: string; value: string }[];
  availability: "on_request";
  price: WebDraftPrice;
  published: true;
  internal: { purchaseCost: string | null; supplierRef: string };
}

export interface WebDraftFields {
  name: string;
  description: string;
  specs: { label: string; value: string }[];
  variants: WebDraftVariant[];
  price: WebDraftPrice;
  internal: {
    internalCode: string;
    supplierName: string;
    supplierRef: string;
    supplierUrl: string;
    purchaseCost: string | null;
    marginPct: string | null;
    privateNotes: string;
    internalReviewStatus: "pending";
    selectedForWeb: false;
  };
  /** URLs de imágenes del proveedor por orden de uso: la primera es la principal. */
  imageUrls: string[];
}

export const DEFAULT_MARGIN_PCT = 30;
export const MAX_IMAGES_PER_PRODUCT = 6;
const MAX_VARIANTS = 30;
const MAX_SPECS = 30;

const clip = (s: string, n: number) => s.trim().slice(0, n);

export function stripHtml(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\s*(br|\/p|\/li|\/div|\/h\d)\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

/** Coste con 2 decimales (el dominio web no admite más) o null si el importe no es válido. */
const costString = (amount: string | null): string | null => {
  const cents = toCentsRounded(amount);
  return cents === null || cents <= 0 || cents > 99_999_999_999 ? null : fromCents(cents);
};

/** Margen en puntos básicos (30 → 3000) o null si no es válido (0–500 %, máx. 2 decimales). */
export function marginToBasisPoints(marginPct: number): number | null {
  if (!Number.isFinite(marginPct) || marginPct < 0 || marginPct > 500) return null;
  return Math.round(marginPct * 100);
}

const salePrice = (cost: string, bp: number) => fromCents(Math.round((toCentsRounded(cost)! * (10_000 + bp)) / 10_000));

export function offerToWebDraft(offer: SupplierProduct, ctx: { supplierName: string; woSku: string | null; marginPct: number; assumeUnit?: PriceUnit | null }): WebDraftFields {
  const d = offer.data;
  const bp = marginToBasisPoints(ctx.marginPct);
  const eff = effectivePricing(offer);
  // Unidad elegida por una persona para todo el envío cuando el proveedor no la publica: resuelve solo ese aviso.
  const assumed = eff.priceUnit === null && ctx.assumeUnit ? ctx.assumeUnit : null;
  const base = offerReadiness(offer);
  const ready = { ready: base.issues.every((i) => assumed && i === "Unidad sin confirmar"), issues: base.issues.filter((i) => !(assumed && i === "Unidad sin confirmar")) };
  const pro = offer.professionalCost;

  // Coste base: el profesional confirmado si existe; si no, lo publicado por el proveedor (solo fiable si la oferta está lista).
  const rawCost = pro?.amount ?? eff.amount;
  const unit = webPriceUnit(pro ? (pro.priceUnit ?? eff.priceUnit) : eff.priceUnit) ?? assumed;
  const taxIncluded = pro && pro.taxIncluded !== null ? pro.taxIncluded : eff.taxIncluded;
  const purchaseCost = costString(rawCost);
  const currencyOk = (pro?.currency ?? eff.currency) === "EUR";
  const reliable = purchaseCost !== null && currencyOk && unit !== null && taxIncluded !== null && (pro ? true : ready.ready);

  const notes: string[] = ["Borrador enviado desde Compras (catálogo de proveedores). Revisar descripción, fotos y precio antes de publicar."];
  let price: WebDraftPrice = { kind: "on_request" };
  if (purchaseCost === null) notes.push("Sin precio de proveedor: precio web «bajo consulta».");
  else if (bp === null) notes.push("Margen no válido: precio web «bajo consulta».");
  else if (!reliable) {
    const why = [...(currencyOk ? [] : ["moneda distinta de EUR"]), ...(unit ? [] : ["unidad sin equivalente web"]), ...(taxIncluded === null ? ["IVA sin confirmar"] : []), ...(pro ? [] : ready.issues)];
    notes.push(`Coste del proveedor guardado (${purchaseCost} ${pro?.currency ?? eff.currency ?? ""}), pero NO se calcula precio de venta: ${[...new Set(why)].join("; ")}. Confirma el coste en Compras o fija el precio a mano.`);
  } else {
    price = { kind: "exact", amount: salePrice(purchaseCost, bp), unit: unit!, taxIncluded, indicative: true, conditions: "Precio orientativo pendiente de revisión antes de publicar." };
    notes.push(`Precio de venta calculado: coste ${purchaseCost} € + margen ${ctx.marginPct}%.${taxIncluded ? " (IVA incluido)" : " (sin IVA)"}`);
    if (assumed) notes.push(`La unidad del precio ("${assumed}") la eligió una persona al enviar: el proveedor no la publica. Comprueba que es correcta.`);
  }

  if (d.availability.status !== "unknown") notes.push(`Disponibilidad en el proveedor: ${d.availability.label ?? d.availability.status}${d.availability.leadTimeText ? ` · plazo: ${d.availability.leadTimeText}` : ""}.`);
  if (d.commercialUnit) notes.push(`Unidad comercial del proveedor: ${d.commercialUnit}.`);
  if (d.documents.length) notes.push(`Documentos del proveedor: ${d.documents.map((x) => `${x.title ?? x.type ?? "documento"} ${x.url}`).join(" | ")}`);
  if (d.accessories.length) notes.push(`Accesorios relacionados: ${d.accessories.map((a) => a.name).join(", ")}.`);
  // Algunos proveedores publican la carpeta sin nombre de archivo: no es una imagen real.
  const imageUrls = [...new Set([...d.images.filter((i) => i.role === "main"), ...d.images.filter((i) => i.role === "gallery")].map((i) => i.url))].filter((u) => !u.endsWith("/")).slice(0, MAX_IMAGES_PER_PRODUCT);
  if (imageUrls.length) notes.push("Descripción e imágenes copiadas del proveedor: confirma que puedes usarlas o sustitúyelas antes de publicar.");

  const specRows: [string, string | null][] = [
    ["Especie", d.attributes.species],
    ["Material", d.attributes.material],
    ["Tratamiento", d.attributes.treatment],
    ["Perfil", d.attributes.profile],
    ["Acabado", d.attributes.finish],
    ["Dimensiones", d.dimensions.label],
    ["Fabricante", d.manufacturer],
    ...d.specs.map((s): [string, string | null] => [s.label, s.value]),
  ];
  const seen = new Set<string>();
  const specs: { label: string; value: string }[] = [];
  for (const [label, value] of specRows) {
    const l = clip(label ?? "", 80);
    const v = clip(value ?? "", 200);
    if (!l || !v || seen.has(l.toLowerCase())) continue;
    seen.add(l.toLowerCase());
    specs.push({ label: l, value: v });
    if (specs.length >= MAX_SPECS) break;
  }

  const variants: WebDraftVariant[] = d.variants.slice(0, MAX_VARIANTS).map((v, i) => {
    const cost = costString(v.publicPrice?.amount ?? null);
    const vUnit = webPriceUnit(v.publicPrice?.priceUnit ?? eff.priceUnit) ?? assumed;
    const vTax = v.publicPrice?.taxIncluded ?? eff.taxIncluded;
    const ok = cost !== null && bp !== null && ready.ready && vUnit !== null && vTax !== null && (v.publicPrice?.currency ?? eff.currency) === "EUR";
    return {
      id: `v${i + 1}-${slug(v.externalId) || "var"}`,
      name: clip(v.name || `Variante ${i + 1}`, 80),
      attributes: v.attributes.map((a) => ({ label: clip(a.label, 80), value: clip(a.value, 200) })).filter((a) => a.label && a.value),
      availability: "on_request",
      price: ok ? { kind: "exact", amount: salePrice(cost, bp), unit: vUnit, taxIncluded: vTax, indicative: true, conditions: "Precio orientativo pendiente de revisión antes de publicar." } : { kind: "on_request" },
      published: true,
      internal: { purchaseCost: cost, supplierRef: clip(v.originalReference ?? v.externalId, 200) },
    };
  });

  return {
    name: clip(d.name, 100),
    description: clip(stripHtml(d.description ?? ""), 4000),
    specs,
    variants,
    price,
    internal: {
      internalCode: ctx.woSku ?? "",
      supplierName: ctx.supplierName,
      supplierRef: d.originalReference ?? offer.externalId,
      supplierUrl: d.url,
      purchaseCost,
      marginPct: bp === null ? null : fromCents(bp),
      privateNotes: notes.join("\n"),
      internalReviewStatus: "pending",
      selectedForWeb: false,
    },
    imageUrls,
  };
}
