/**
 * Preparación para presupuestar: una oferta con unidad, IVA, moneda o vigencia sin confirmar
 * queda IDENTIFICADA y NUNCA se usa automáticamente para calcular un presupuesto.
 * Funciones puras (sin Next ni Prisma).
 */
import type { CanonicalMaterial, SupplierProduct } from "./entities";

export interface EffectivePricing {
  amount: string | null;
  currency: string | null;
  priceUnit: string | null;
  taxIncluded: boolean | null;
  unitConfirmed: boolean;
  taxConfirmed: boolean;
  verified: boolean;
}

/** Valores efectivos: la confirmación humana prevalece sobre lo publicado, pero nunca inventa un importe. */
export function effectivePricing(p: Pick<SupplierProduct, "data" | "priceConfirmation" | "priceStatus">): EffectivePricing {
  const pub = p.data.pricing.supplierPublic;
  const c = p.priceConfirmation;
  const unit = c?.priceUnit ?? pub.priceUnit;
  const tax = c && c.taxIncluded !== null ? c.taxIncluded : pub.taxIncluded;
  return {
    amount: pub.amount,
    currency: pub.currency,
    priceUnit: unit,
    taxIncluded: tax,
    unitConfirmed: Boolean(c?.priceUnit),
    taxConfirmed: c?.taxIncluded !== null && c?.taxIncluded !== undefined,
    verified: p.priceStatus === "live" || Boolean(c?.priceVerified),
  };
}

export interface Readiness {
  ready: boolean;
  issues: string[];
}

export function offerReadiness(p: Pick<SupplierProduct, "data" | "priceConfirmation" | "priceStatus" | "status">): Readiness {
  const e = effectivePricing(p);
  const issues: string[] = [];
  if (e.amount === null) issues.push("Precio sin confirmar");
  if (e.amount !== null && !e.currency) issues.push("Moneda sin confirmar");
  if (e.priceUnit === null) issues.push("Unidad sin confirmar");
  if (e.taxIncluded === null) issues.push("IVA sin confirmar");
  if (!e.verified) issues.push(p.priceStatus === "historic" ? "Tarifa histórica: confirmar vigencia" : "Tarifa sin verificar");
  if (p.status === "absent") issues.push("No aparece en la última extracción completa");
  return { ready: issues.length === 0, issues };
}

export function materialQuoteReadiness(m: CanonicalMaterial): Readiness {
  const issues: string[] = [];
  if (m.status !== "approved") issues.push("Material pendiente de aprobación");
  if (!m.unit) issues.push("Unidad del material sin definir");
  if (!m.salePrice) issues.push("Precio de venta Wood Origen sin definir");
  return { ready: issues.length === 0, issues };
}

const LINE_UNIT: Record<string, string> = { m2: "m²", m3: "m³", ml: "ml", unit: "un", project: "un" };
/** Unidad de una partida de presupuesto (Mi Taller) a partir de la unidad comercial del material. */
export const quoteLineUnit = (unit: string): string => LINE_UNIT[unit] ?? unit.slice(0, 20);

const WEB_UNIT: Record<string, "m2" | "ml" | "unit" | "m3" | "project"> = { m2: "m2", ml: "ml", unit: "unit", m3: "m3", project: "project" };
/** Unidad de precio web admitida por el dominio, o null si no hay equivalencia exacta. */
export const webPriceUnit = (unit: string | null): "m2" | "ml" | "unit" | "m3" | "project" | null => (unit ? (WEB_UNIT[unit] ?? null) : null);
