import type { ProductCard } from "@/core/application/purchasing/purchasing-admin-service";

const UNIT_LABEL: Record<string, string> = { m2: "m²", m3: "m³", ml: "ml", unit: "ud." };
const CURRENCY: Record<string, string> = { EUR: "€", USD: "$", GBP: "£" };

export function formatMoney(amount: string | null, currency: string | null): string {
  if (amount === null) return "Sin precio publicado";
  const n = Number(amount);
  const text = n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${text} ${currency ? (CURRENCY[currency] ?? currency) : ""}`.trim();
}

export function formatPrice(c: Pick<ProductCard, "price" | "currency" | "priceUnit" | "taxIncluded">): string {
  if (c.price === null) return "Sin precio publicado";
  const unit = c.priceUnit ? ` / ${UNIT_LABEL[c.priceUnit] ?? c.priceUnit}` : "";
  return `${formatMoney(c.price, c.currency)}${unit}`;
}

export const taxLabel = (taxIncluded: boolean | null) => (taxIncluded === true ? "IVA incluido" : taxIncluded === false ? "sin IVA" : "IVA no indicado");

export const AVAILABILITY_LABEL: Record<string, string> = {
  in_stock: "En stock",
  out_of_stock: "Agotado",
  coming_soon: "Próximamente",
  on_request: "Bajo pedido",
  unknown: "No indicada",
};

export const RUN_STATUS_LABEL: Record<string, string> = {
  running: "En curso",
  paused: "Pausada (se reanuda)",
  completed: "Completada",
  partial: "Completada con errores",
  failed: "Fallida",
  blocked: "Bloqueada por el sitio",
};

export const FREQUENCY_LABEL: Record<string, string> = { manual: "Solo manual", hourly: "Cada hora", daily: "Diaria", weekly: "Semanal" };

export const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" }) : "—");

export const SUPPLIER_STATUS_LABEL: Record<string, string> = { active: "Activo", paused: "Pausado", archived: "Archivado" };

export const COMPAT_LABEL: Record<string, { label: string; tone: "success" | "warning" | "danger" | "neutral" }> = {
  compatible: { label: "Compatible: se puede leer", tone: "success" },
  needs_adapter: { label: "Requiere adaptador específico", tone: "warning" },
  blocked: { label: "Bloqueada: solo tarifa", tone: "danger" },
  tariff_only: { label: "Solo tarifa (Excel/CSV/JSON)", tone: "warning" },
  unknown: { label: "Lectura web sin comprobar", tone: "neutral" },
};

export const PRICE_STATUS_LABEL: Record<string, string> = { live: "Leído de la web", historic: "Tarifa histórica", unverified: "Tarifa sin verificar" };
export const MATERIAL_STATUS_LABEL: Record<string, string> = { pending_approval: "Pendiente de aprobación", approved: "Aprobado", archived: "Archivado" };