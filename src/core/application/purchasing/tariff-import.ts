/**
 * Importación de tarifas (JSON / CSV / Excel) como alternativa cuando una web no se puede leer.
 * Aquí solo hay lógica pura: convertir filas en productos normalizados. La lectura de ficheros Excel está en infraestructura.
 */
import { normalizeMoney } from "../../domain/purchasing/money";
import {
  buildNormalized,
  normalizedProductSchema,
  type AvailabilityStatus,
  type NormalizedProduct,
} from "../../domain/purchasing/normalized-product";
import type { ProfessionalCost, Supplier } from "../../domain/purchasing/entities";

export type TariffRecord = Record<string, unknown>;

/** Parser CSV mínimo (comillas, saltos de línea en celdas, delimitador `,` o `;` o tabulador). */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const first = src.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = [";", "\t", ","].map((d) => [d, first.split(d).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

/** Primera fila = cabeceras. Devuelve objetos con las cabeceras normalizadas (minúsculas, sin acentos). */
export function matrixToRecords(matrix: unknown[][]): TariffRecord[] {
  if (matrix.length < 2) return [];
  const headers = matrix[0].map((h) => headerKey(String(h ?? "")));
  return matrix.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? null]).filter(([h]) => h)));
}

export const headerKey = (h: string) =>
  h
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const ALIASES = {
  externalId: ["external_id", "id", "id_externo", "ref", "referencia", "sku", "codigo", "code", "reference"],
  name: ["name", "nombre", "producto", "descripcion", "articulo", "description"],
  price: ["price", "precio", "pvp", "precio_publico", "precio_publicado", "tarifa_publica", "precio_con_iva"],
  priceNet: ["precio_sin_iva", "precio_neto", "net_price_excl_tax"],
  previousPrice: ["previous_price", "precio_anterior", "old_price"],
  cost: ["cost", "coste", "costo", "precio_profesional", "precio_coste", "tarifa", "tarifa_profesional", "net_price"],
  currency: ["currency", "moneda", "divisa"],
  unit: ["unit", "unidad", "unidad_precio", "price_unit", "um"],
  taxIncluded: ["tax_included", "iva_incluido", "con_iva"],
  taxRate: ["tax_rate", "iva", "iva_pct", "tax"],
  category: ["category", "categoria", "familia", "grupo"],
  url: ["url", "enlace", "link"],
  image: ["image", "imagen", "foto", "image_url"],
  availability: ["availability", "disponibilidad", "stock", "estado"],
  manufacturer: ["manufacturer", "marca", "fabricante", "brand"],
  descriptionText: ["long_description", "descripcion_larga", "detalle", "especificacion", "especificaciones"],
  material: ["material"],
  species: ["species", "especie"],
  treatment: ["treatment", "tratamiento"],
  finish: ["finish", "acabado"],
  profile: ["profile", "perfil"],
  dimensions: ["dimensions", "medidas", "dimensiones", "formato"],
} as const;

function pick(rec: TariffRecord, key: keyof typeof ALIASES): string | null {
  for (const a of ALIASES[key]) {
    const v = rec[a];
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
  }
  return null;
}

const asBool = (v: string | null): boolean | null => {
  if (v === null) return null;
  const s = v.toLowerCase();
  if (["si", "sí", "s", "yes", "y", "true", "1", "incluido"].includes(s)) return true;
  if (["no", "n", "false", "0", "excluido"].includes(s)) return false;
  return null;
};

function availabilityFrom(v: string | null): { status: AvailabilityStatus; label: string | null; stock: number | null } {
  if (!v) return { status: "unknown", label: null, stock: null };
  if (/^\d+$/.test(v)) return { status: Number(v) > 0 ? "in_stock" : "out_of_stock", label: null, stock: Number(v) };
  const s = v.toLowerCase();
  if (/agotad|sin stock|out/.test(s)) return { status: "out_of_stock", label: v, stock: null };
  if (/en stock|disponible|in stock/.test(s)) return { status: "in_stock", label: v, stock: null };
  if (/pr[oó]xim|coming/.test(s)) return { status: "coming_soon", label: v, stock: null };
  if (/consulta|pedido|request/.test(s)) return { status: "on_request", label: v, stock: null };
  return { status: "unknown", label: v, stock: null };
}

export interface MappedRow {
  product: NormalizedProduct;
  cost: Omit<ProfessionalCost, "confirmedAt" | "confirmedBy"> | null;
}

export interface TariffRowError {
  row: number;
  error: string;
}

/**
 * Convierte una fila de tarifa en un producto normalizado.
 * Si la fila ya viene en formato normalizado (JSON exportado), se valida con el esquema y se respeta.
 */
export function mapTariffRow(rec: TariffRecord, rowNumber: number, supplier: Pick<Supplier, "id" | "name" | "baseUrl">, now: string, fileName: string): MappedRow | TariffRowError {
  if (rec && typeof rec === "object" && "schemaVersion" in rec) {
    const parsed = normalizedProductSchema.safeParse({ ...rec, supplier: { id: supplier.id, name: supplier.name } });
    if (!parsed.success) return { row: rowNumber, error: `Formato normalizado inválido: ${parsed.error.issues[0]?.message ?? "error"}` };
    const p = parsed.data;
    return { product: { ...p, extraction: { ...p.extraction, extractedAt: now, source: { kind: "import_file", url: fileName, adapter: "tariff-import", adapterVersion: "1" } } }, cost: null };
  }
  const externalId = pick(rec, "externalId");
  const name = pick(rec, "name");
  if (!externalId) return { row: rowNumber, error: "Falta la referencia / identificador" };
  if (!name) return { row: rowNumber, error: "Falta el nombre" };

  // "Precio sin IVA" (formato de la Central de Compras) se interpreta como precio publicado SIN IVA.
  const netOnly = pick(rec, "price") === null && pick(rec, "priceNet") !== null;
  const priceRaw = pick(rec, "price") ?? pick(rec, "priceNet");
  const amount = normalizeMoney(priceRaw);
  const costAmount = normalizeMoney(pick(rec, "cost"));
  if (priceRaw !== null && amount === null) return { row: rowNumber, error: `Precio no válido: ${priceRaw}` };
  if (pick(rec, "cost") !== null && costAmount === null) return { row: rowNumber, error: `Coste no válido: ${pick(rec, "cost")}` };

  const currency = pick(rec, "currency") ?? "EUR";
  const unit = pick(rec, "unit");
  const taxIncluded = netOnly ? false : asBool(pick(rec, "taxIncluded"));
  const taxRate = normalizeMoney(pick(rec, "taxRate"));
  let url = pick(rec, "url") ?? supplier.baseUrl;
  try {
    new URL(url);
  } catch {
    url = supplier.baseUrl;
  }
  const image = pick(rec, "image");
  const category = pick(rec, "category");
  const dim = pick(rec, "dimensions");
  const av = availabilityFrom(pick(rec, "availability"));

  const product = buildNormalized(
    {
      supplier: { id: supplier.id, name: supplier.name },
      externalId,
      name,
      url,
      extraction: { extractedAt: now, source: { kind: "import_file", url: fileName, adapter: "tariff-import", adapterVersion: "1" } },
    },
    {
      originalReference: externalId,
      manufacturer: pick(rec, "manufacturer"),
      description: pick(rec, "descriptionText"),
      categories: category ? [{ externalId: null, name: category, url: null }] : [],
      attributes: { material: pick(rec, "material"), species: pick(rec, "species"), treatment: pick(rec, "treatment"), profile: pick(rec, "profile"), finish: pick(rec, "finish") },
      dimensions: { label: dim, values: [], unit: null },
      commercialUnit: unit,
      pricing: {
        supplierPublic: { amount, currency: amount ? currency : null, taxIncluded: amount ? taxIncluded : null, taxRatePct: taxRate, priceUnit: unit, previousAmount: normalizeMoney(pick(rec, "previousPrice")) },
        professionalCost: null,
        woodOrigenSale: null,
      },
      availability: { status: av.status, label: av.label, stock: av.stock, leadTimeDays: null, leadTimeText: null },
      images: image && /^https?:\/\//i.test(image) ? [{ url: image, role: "main", alt: null }] : [],
    },
  );
  return {
    product,
    cost: costAmount ? { amount: costAmount, currency, taxIncluded, priceUnit: unit, note: `Tarifa importada (${fileName})` } : null,
  };
}

export const isRowError = (r: MappedRow | TariffRowError): r is TariffRowError => "error" in r;
