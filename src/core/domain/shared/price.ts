import { z } from "zod";

export const PRICE_KINDS = ["exact", "from", "range", "on_request"] as const;
export const PRICE_UNITS = ["m2", "ml", "unit", "project", "m3"] as const;

export const PRICE_KIND_LABEL: Record<(typeof PRICE_KINDS)[number], string> = {
  exact: "Precio exacto",
  from: "Desde",
  range: "Rango",
  on_request: "Bajo consulta",
};

export const PRICE_UNIT_LABEL: Record<(typeof PRICE_UNITS)[number], string> = {
  m2: "m²",
  ml: "ml",
  unit: "ud.",
  project: "proyecto",
  m3: "m³",
};

/** Decimal como string: se evita la aritmética en coma flotante en el intercambio. */
const decimal = z.string().regex(/^\d{1,9}(\.\d{1,2})?$/, "Decimal inválido (ej. 39 o 39.50)");

/** Convierte un decimal "39.50" en céntimos enteros sin pasar por floats. */
export function toCents(value: string): number {
  const [int, frac = ""] = value.split(".");
  return Number(int) * 100 + Number((frac + "00").slice(0, 2));
}

export function fromCents(cents: number): string {
  const int = Math.floor(cents / 100);
  const frac = String(cents % 100).padStart(2, "0");
  return `${int}.${frac}`;
}

export const priceSchema = z
  .object({
    kind: z.enum(PRICE_KINDS).default("on_request"),
    amount: decimal.nullable().default(null),
    maximumAmount: decimal.nullable().default(null),
    currency: z.literal("EUR").default("EUR"),
    unit: z.enum(PRICE_UNITS).default("unit"),
    taxIncluded: z.boolean().nullable().default(null),
    taxRate: decimal.nullable().default(null),
    validFrom: z.string().nullable().default(null),
    validUntil: z.string().nullable().default(null),
    conditions: z.string().max(500).default(""),
    indicative: z.boolean().default(true),
  })
  .superRefine((p, ctx) => {
    const need = (cond: boolean, path: string, message: string) => {
      if (!cond) ctx.addIssue({ code: "custom", path: [path], message });
    };
    if (p.kind === "on_request") {
      need(p.amount === null && p.maximumAmount === null, "amount", "Bajo consulta no admite importes");
    } else {
      need(p.amount !== null, "amount", "Falta el importe");
    }
    if (p.kind === "range") {
      need(p.maximumAmount !== null, "maximumAmount", "Falta el importe máximo");
      if (p.amount !== null && p.maximumAmount !== null) {
        need(toCents(p.maximumAmount) >= toCents(p.amount), "maximumAmount", "El máximo debe ser ≥ al mínimo");
      }
    } else {
      need(p.maximumAmount === null, "maximumAmount", "Solo los rangos admiten máximo");
    }
  });

export type Price = z.infer<typeof priceSchema>;

export const onRequestPrice = (): Price => priceSchema.parse({ kind: "on_request" });

/** Un precio ausente o "on_request" nunca se muestra como 0. */
export function isPriced(price: Price | null | undefined): price is Price {
  return !!price && price.kind !== "on_request" && price.amount !== null;
}

export function formatMoney(value: string, currency = "EUR"): string {
  const cents = toCents(value);
  const hasCents = cents % 100 !== 0;
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency,
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatPrice(price: Price | null | undefined): string {
  if (!isPriced(price)) return "Consultar";
  const unit = price.unit === "unit" || price.unit === "project" ? "" : `/${PRICE_UNIT_LABEL[price.unit]}`;
  const amount = formatMoney(price.amount!, price.currency);
  if (price.kind === "range" && price.maximumAmount) {
    return `${amount} – ${formatMoney(price.maximumAmount, price.currency)}${unit}`;
  }
  return `${amount}${unit}`;
}
