/**
 * Formato común (versionado) de un producto de proveedor.
 *
 * Reglas:
 *  - Todo campo desconocido es `null` (o lista vacía). Nunca se inventa un dato.
 *  - Se separan TRES precios distintos:
 *      1. `pricing.supplierPublic`   → lo que el proveedor publica en su web (lo escribe el extractor).
 *      2. `pricing.professionalCost` → coste profesional CONFIRMADO (lo introduce una persona o una tarifa importada).
 *      3. `pricing.woodOrigenSale`   → precio de venta Wood Origen (lo decide Wood Origen; el extractor nunca lo toca).
 *  - `commercial.fcReference` y `commercial.woSku` solo existen cuando una persona vincula/aprueba el material.
 */
import { z } from "zod";

export const NORMALIZED_SCHEMA_VERSION = "1.0" as const;

const decimal = z.string().regex(/^\d+(\.\d+)?$/);
const nullableText = z.string().nullable();

export const AVAILABILITY_STATUS = ["in_stock", "out_of_stock", "coming_soon", "on_request", "unknown"] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_STATUS)[number];

export const SOURCE_KINDS = ["embedded_js_data", "json_ld", "microdata", "feed", "api", "html", "import_file"] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];

const moneySchema = z.object({
  amount: decimal.nullable(),
  currency: z.string().nullable(),
  taxIncluded: z.boolean().nullable(),
  taxRatePct: decimal.nullable(),
  priceUnit: nullableText,
});
export type Money = z.infer<typeof moneySchema>;

const labelValue = z.object({ label: z.string(), value: z.string() });

export const normalizedProductSchema = z.object({
  schemaVersion: z.literal(NORMALIZED_SCHEMA_VERSION),
  supplier: z.object({ id: z.string().min(1), name: z.string().min(1) }),
  externalId: z.string().min(1),
  originalReference: nullableText,
  name: z.string().min(1),
  manufacturer: nullableText,
  description: nullableText,
  categories: z.array(z.object({ externalId: nullableText, name: z.string(), url: nullableText })),
  attributes: z.object({
    material: nullableText,
    species: nullableText,
    treatment: nullableText,
    profile: nullableText,
    finish: nullableText,
  }),
  dimensions: z.object({ label: nullableText, values: z.array(z.number()), unit: z.enum(["mm", "cm", "m"]).nullable() }),
  specs: z.array(labelValue),
  variants: z.array(
    z.object({
      externalId: z.string(),
      name: z.string(),
      originalReference: nullableText,
      attributes: z.array(labelValue),
      publicPrice: moneySchema.nullable(),
      availability: z.enum(AVAILABILITY_STATUS),
    }),
  ),
  commercialUnit: nullableText,
  pricing: z.object({
    supplierPublic: moneySchema.extend({ previousAmount: decimal.nullable() }),
    professionalCost: moneySchema
      .extend({ confirmedAt: nullableText, confirmedBy: nullableText, note: nullableText })
      .nullable(),
    woodOrigenSale: moneySchema.nullable(),
  }),
  availability: z.object({
    status: z.enum(AVAILABILITY_STATUS),
    label: nullableText,
    stock: z.number().int().nullable(),
    leadTimeDays: z.number().int().nullable(),
    leadTimeText: nullableText,
  }),
  url: z.string().url(),
  images: z.array(z.object({ url: z.string().url(), role: z.enum(["main", "gallery", "thumbnail"]), alt: nullableText })),
  documents: z.array(z.object({ title: nullableText, url: z.string().url(), type: nullableText })),
  accessories: z.array(z.object({ externalId: nullableText, name: z.string(), url: nullableText, originalReference: nullableText, publicPrice: decimal.nullable() })),
  commercial: z.object({ fcReference: nullableText, woSku: nullableText }),
  extraction: z.object({
    extractedAt: z.string(),
    source: z.object({ kind: z.enum(SOURCE_KINDS), url: z.string(), adapter: z.string(), adapterVersion: z.string() }),
    validation: z.object({ status: z.enum(["valid", "warnings", "invalid"]), issues: z.array(z.string()) }),
  }),
});

export type NormalizedProduct = z.infer<typeof normalizedProductSchema>;

export const emptyMoney = (): Money => ({ amount: null, currency: null, taxIncluded: null, taxRatePct: null, priceUnit: null });

/** Revisa coherencia del dato extraído. Nunca modifica nada: solo informa. */
export function validateNormalized(p: NormalizedProduct): NormalizedProduct["extraction"]["validation"] {
  const issues: string[] = [];
  let invalid = false;
  if (!p.name.trim()) {
    issues.push("Sin nombre");
    invalid = true;
  }
  if (!p.externalId.trim()) {
    issues.push("Sin identificador externo");
    invalid = true;
  }
  const price = p.pricing.supplierPublic;
  if (price.amount === null) issues.push("Sin precio publicado");
  else {
    if (!price.currency) issues.push("Moneda no indicada");
    if (price.taxIncluded === null) issues.push("No consta si el precio incluye IVA");
    if (!price.priceUnit) issues.push("Unidad de precio no indicada");
  }
  if (p.images.length === 0) issues.push("Sin imágenes");
  return { status: invalid ? "invalid" : issues.length ? "warnings" : "valid", issues };
}

/** Construye un producto con todos los campos desconocidos a null. Los adaptadores rellenan solo lo que la fuente publica. */
export function buildNormalized(
  base: Pick<NormalizedProduct, "supplier" | "externalId" | "name" | "url"> & { extraction: Omit<NormalizedProduct["extraction"], "validation"> },
  patch: Partial<Omit<NormalizedProduct, "supplier" | "externalId" | "name" | "url" | "extraction" | "schemaVersion">> = {},
): NormalizedProduct {
  const draft: NormalizedProduct = {
    schemaVersion: NORMALIZED_SCHEMA_VERSION,
    supplier: base.supplier,
    externalId: base.externalId,
    originalReference: null,
    name: base.name,
    manufacturer: null,
    description: null,
    categories: [],
    attributes: { material: null, species: null, treatment: null, profile: null, finish: null },
    dimensions: { label: null, values: [], unit: null },
    specs: [],
    variants: [],
    commercialUnit: null,
    pricing: { supplierPublic: { ...emptyMoney(), previousAmount: null }, professionalCost: null, woodOrigenSale: null },
    availability: { status: "unknown", label: null, stock: null, leadTimeDays: null, leadTimeText: null },
    url: base.url,
    images: [],
    documents: [],
    accessories: [],
    commercial: { fcReference: null, woSku: null },
    ...patch,
    extraction: { ...base.extraction, validation: { status: "valid", issues: [] } },
  };
  draft.extraction.validation = validateNormalized(draft);
  return draft;
}
