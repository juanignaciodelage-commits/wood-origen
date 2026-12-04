/**
 * Lectura e inspección del Excel maestro (WOOD_ORIGEN_Catalogo_Maestro / Central de Compras).
 * Lógica pura: recibe las hojas ya leídas (matrices) y devuelve filas interpretadas + un informe de inspección.
 * Detecta el rol de cada hoja por sus cabeceras (no por su nombre), así que tolera cambios de versión.
 */
import { normalizeMoney } from "../../domain/purchasing/money";
import { headerKey } from "./tariff-import";

export interface SheetData {
  sheet: string;
  data: unknown[][];
}

export type SheetRole = "materials" | "catalog" | "alternatives" | "captures" | "suppliers" | "control" | "readme" | "unknown";
type DataRole = "materials" | "catalog" | "alternatives" | "captures" | "suppliers";

/** Nombre de proveedor → clave estable (minúsculas, sin acentos). Compartido con el servicio de importación. */
export const supplierSlug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const FIELDS = {
  // Hoja «Catálogo» del WOOD_ORIGEN_Catalogo_Maestro: la más completa (una fila por material y proveedor de referencia).
  catalog: {
    code: ["codigo_interno"],
    family: ["categoria"],
    subfamily: ["subcategoria_origen"],
    material: ["material"],
    dims: ["medidas"],
    variant: ["variante"],
    unit: ["unidad"],
    priceNet: ["coste_sin_iva"],
    supplier: ["proveedor_de_referencia"],
    supplierSku: ["ref_proveedor"],
    favorite: ["favorito"],
    priceState: ["estado_precio"],
    priceStateOrig: ["estado_precio_original"],
    asOf: ["fecha_referencia"],
    url: ["enlace"],
    notes: ["notas_de_origen"],
    fc: ["ref_web", "referencia_fc", "ref_fc", "codigo_fc"],
    dossierLink: ["vinculo_dossier"],
    dossierPage: ["pagina_dossier"],
    woSku: ["codigo_wo_solicitado", "codigo_wo"],
    originalName: ["nombre_original"],
    spec: ["especificacion_original"],
  },
  // Hoja «Ofertas»: alternativas de otros proveedores para un mismo material (clave: Código interno + proveedor + referencia).
  alternatives: {
    code: ["codigo_interno"],
    material: ["material"],
    supplier: ["proveedor"],
    supplierSku: ["ref_proveedor"],
    variant: ["medidas_variante"],
    unit: ["unidad"],
    costNet: ["coste_neto_unidad"],
    offerState: ["estado_oferta"],
    equivalence: ["equivalencia"],
    asOf: ["fecha_consulta"],
    url: ["enlace"],
    notes: ["observaciones"],
    pvp: ["pvp_iva_incl"],
    availability: ["disponibilidad"],
  },
  materials: {
    code: ["codigo", "cod", "ref", "referencia"],
    family: ["familia", "categoria", "grupo"],
    name: ["producto", "nombre", "descripcion"],
    spec: ["especificacion", "especificaciones"],
    unit: ["unidad", "ud", "um"],
    priceNet: ["precio_sin_iva", "precio_neto", "coste"],
    supplier: ["proveedor"],
    priceState: ["estado_precio", "estado"],
    asOf: ["fecha_referencia", "fecha"],
    url: ["enlace", "url", "fuente"],
    notes: ["notas", "observaciones"],
    fc: ["referencia_fc", "ref_fc", "codigo_fc", "fc"],
    woSku: ["codigo_wo", "sku_wo", "sku_wood_origen"],
    favorite: ["favorito"],
  },
  captures: {
    captureId: ["id_captura_provisional", "id_captura"],
    supplierSku: ["sku_proveedor", "ref_proveedor"],
    supplier: ["proveedor"],
    family: ["familia", "categoria"],
    name: ["nombre_comercial", "producto", "nombre"],
    material: ["material"],
    profile: ["perfil_acabado", "perfil"],
    thickness: ["espesor_mm"],
    width: ["ancho_mm"],
    length: ["largo_mm"],
    unit: ["unidad"],
    pricePublished: ["precio_publicado_eur", "precio_publicado"],
    vat: ["iva_publicado", "iva"],
    cost: ["coste_neto_eur", "coste_neto"],
    condition: ["condicion_paquete", "condicion"],
    url: ["fuente_producto", "enlace", "url"],
    asOf: ["fecha_consulta", "fecha"],
    imageUrl: ["url_imagen"],
    imageState: ["estado_imagen"],
    favorite: ["favorito"],
    woCode: ["codigo_wo"],
    reviewState: ["estado_revision"],
    fc: ["referencia_fc", "ref_fc", "codigo_fc", "fc"],
  },
  suppliers: {
    name: ["proveedor"],
    url: ["fuente", "enlace", "url"],
    status: ["estado"],
    next: ["siguiente_paso"],
  },
} as const;

type RoleFields = typeof FIELDS;
type FieldMap<R extends keyof RoleFields> = Record<keyof RoleFields[R], number | null>;

const REQUIRED: Record<DataRole, string[]> = {
  materials: ["code", "name", "priceNet", "supplier"],
  catalog: ["code", "material", "supplier", "priceNet"],
  alternatives: ["code", "supplier", "supplierSku", "costNet"],
  captures: ["captureId", "supplier", "name"],
  suppliers: ["name", "url"],
};

function mapHeaders<R extends DataRole>(role: R, headers: string[]): { map: FieldMap<R>; recognized: number } {
  const keys = headers.map(headerKey);
  const map = {} as Record<string, number | null>;
  let recognized = 0;
  for (const [field, aliases] of Object.entries(FIELDS[role])) {
    const idx = keys.findIndex((k) => (aliases as readonly string[]).includes(k));
    map[field] = idx >= 0 ? idx : null;
    if (idx >= 0) recognized++;
  }
  return { map: map as FieldMap<R>, recognized };
}

export interface SheetInspection {
  sheet: string;
  role: SheetRole;
  headerRow: number | null;
  rows: number;
  columns: { header: string; field: string | null }[];
  unrecognized: string[];
  missingRequired: string[];
  note: string;
}

interface DetectedSheet {
  inspection: SheetInspection;
  headerIndex: number;
  maps: { materials?: FieldMap<"materials">; catalog?: FieldMap<"catalog">; alternatives?: FieldMap<"alternatives">; captures?: FieldMap<"captures">; suppliers?: FieldMap<"suppliers"> };
  body: unknown[][];
}

const cell = (v: unknown): string => (v === null || v === undefined ? "" : v instanceof Date ? v.toISOString().slice(0, 10) : String(v).trim());

function detectSheet(s: SheetData): DetectedSheet {
  let best: { role: DataRole; idx: number; score: number } | null = null;
  const limit = Math.min(s.data.length, 15);
  for (let i = 0; i < limit; i++) {
    const headers = (s.data[i] ?? []).map(cell);
    if (headers.filter(Boolean).length < 3) continue;
    for (const role of ["materials", "catalog", "alternatives", "captures", "suppliers"] as const) {
      const { recognized } = mapHeaders(role, headers);
      const missing = REQUIRED[role].filter((f) => (mapHeaders(role, headers).map as Record<string, number | null>)[f] === null);
      const score = recognized - missing.length * 2;
      if (recognized >= 3 && missing.length === 0 && (!best || score > best.score)) best = { role, idx: i, score };
    }
  }
  const empty = { materials: undefined, captures: undefined, suppliers: undefined };
  if (!best) {
    const first = s.data.slice(0, 3).map((r) => (r ?? []).map(cell).join(" ")).join(" ").toLowerCase();
    const flat = (s.data[0] ?? []).map((c) => headerKey(cell(c)));
    const role: SheetRole = flat.includes("campo") && flat.includes("criterio") ? "control" : /como usar|catalogo del taller|importacion/.test(first.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) || s.sheet.toLowerCase().includes("usar") ? "readme" : "unknown";
    return {
      inspection: { sheet: s.sheet, role, headerRow: null, rows: s.data.length, columns: [], unrecognized: [], missingRequired: [], note: role === "unknown" ? "Hoja no reconocida: no se importa." : "Hoja informativa: no se importa (se conserva como referencia)." },
      headerIndex: -1,
      maps: empty,
      body: [],
    };
  }
  const headers = (s.data[best.idx] ?? []).map(cell);
  const m = mapHeaders(best.role, headers);
  const known = new Set(Object.values(m.map).filter((v) => v !== null));
  const body = s.data.slice(best.idx + 1).filter((r) => (r ?? []).some((c) => cell(c) !== ""));
  return {
    inspection: {
      sheet: s.sheet,
      role: best.role,
      headerRow: best.idx + 1,
      rows: body.length,
      columns: headers.map((h, i) => ({ header: h, field: (Object.entries(m.map).find(([, v]) => v === i)?.[0] as string | undefined) ?? null })),
      unrecognized: headers.filter((h, i) => h && !known.has(i)),
      missingRequired: [],
      note:
        best.role === "captures"
          ? "Candidatos pendientes de revisión (unidad, precio neto e IVA). Solo se importan si lo activas."
          : best.role === "catalog"
            ? "Catálogo maestro (hoja principal): una fila por material y proveedor (clave: Código interno). Aporta FC, vínculo con el dossier y referencias de proveedor; sustituye a la hoja Materiales cuando ambas existen."
            : best.role === "alternatives"
              ? "Ofertas alternativas de otros proveedores para un mismo material (Código interno + proveedor + referencia). Las filas de notas se ignoran."
              : best.role === "materials"
                ? "Catálogo de materiales: una fila por producto y proveedor (clave: Código)."
                : "Agenda de proveedores: fuentes y estado de acceso.",
    },
    headerIndex: best.idx,
    maps: { [best.role]: m.map } as DetectedSheet["maps"],
    body,
  };
}

export function inspectWorkbook(sheets: SheetData[]): SheetInspection[] {
  return sheets.map((s) => detectSheet(s).inspection);
}

/* ───────────── Filas interpretadas ───────────── */

export interface ParsedOffer {
  source: "materials" | "catalog" | "alternatives" | "captures";
  sheet: string;
  row: number;
  supplierName: string;
  externalId: string;
  supplierSku: string | null;
  name: string;
  family: string | null;
  subfamily: string | null;
  spec: string | null;
  material: string | null;
  profile: string | null;
  unit: string | null;
  price: string | null;
  priceIsNet: boolean | null;
  /** true = IVA incluido; false = sin IVA; null = no confirmado. */
  taxIncluded: boolean | null;
  priceStatus: "historic" | "unverified";
  /** Texto original del estado del precio en el Excel. */
  priceStateText: string | null;
  asOf: string | null;
  url: string | null;
  notes: string | null;
  dimensions: number[];
  fcReference: string | null;
  proposedWoSku: string | null;
  proposedFavorite: boolean;
  imageNote: string | null;
  costNet: string | null;
  condition: string | null;
  /** Código del material al que pertenece una oferta alternativa (hoja Ofertas). */
  groupCode: string | null;
  equivalence: string | null;
  availability: string | null;
  dossierLink: string | null;
  dossierPage: string | null;
}

export interface ParsedSupplier {
  name: string;
  url: string | null;
  status: string | null;
  next: string | null;
}

export interface RowIssue {
  sheet: string;
  row: number;
  error: string;
}

const UNIT_MAP: Record<string, string> = { "m²": "m2", m2: "m2", "m³": "m3", m3: "m3", ml: "ml", "ud": "unit", "ud.": "unit", u: "unit", un: "unit", unidad: "unit", unidades: "unit", pza: "unit" };
// Marcadores de «sin dato»: nunca son una unidad.
const UNIT_PLACEHOLDER = /^(pendiente|consultar|ver ficha|n\/?a|-|—|\?)$/i;
export function normalizeUnit(u: string): string | null {
  const t = u.trim().toLowerCase();
  if (!t || UNIT_PLACEHOLDER.test(t)) return null;
  return UNIT_MAP[t] ?? (/^[a-z0-9²³./ ]{1,12}$/.test(t) ? t : null);
}

const isoDate = (v: unknown): string | null => {
  const s = cell(v);
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}T00:00:00.000Z`;
  const d = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
  return d ? `${d[3]}-${d[2].padStart(2, "0")}-${d[1].padStart(2, "0")}T00:00:00.000Z` : null;
};

const truthy = (v: unknown) => /^(si|sí|s|yes|true|1|x)$/i.test(cell(v));
const get = (row: unknown[], idx: number | null) => (idx === null ? "" : cell(row[idx]));
const opt = (v: string) => (v === "" ? null : v);

export interface ParsedWorkbook {
  inspections: SheetInspection[];
  offers: ParsedOffer[];
  suppliers: ParsedSupplier[];
  issues: RowIssue[];
  /** Filas de «Materiales» ya cubiertas por la hoja «Catálogo» (mismo proveedor y código): no se cuentan dos veces. */
  coveredByCatalog: number;
  /** Filas de «Ofertas» que describen una oferta ya presente en Catálogo/Materiales (mismo proveedor y referencia): se fusionan. */
  mergedAlternatives: number;
  /** Filas de notas/instrucciones sin proveedor ni referencia dentro de «Ofertas»: se ignoran. */
  ignoredNotes: number;
}

const DEFAULTS = { subfamily: null, priceStateText: null, groupCode: null, equivalence: null, availability: null, dossierLink: null, dossierPage: null } as const;
const FC_SUFFIX = /\s*\|\s*FC-[A-Z0-9-]+\s*$/i;

export function parseWorkbook(sheets: SheetData[]): ParsedWorkbook {
  const out: ParsedWorkbook = { inspections: [], offers: [], suppliers: [], issues: [], coveredByCatalog: 0, mergedAlternatives: 0, ignoredNotes: 0 };
  const alternatives: ParsedOffer[] = [];
  for (const s of sheets) {
    const d = detectSheet(s);
    out.inspections.push(d.inspection);
    const firstRow = d.headerIndex + 2; // fila de Excel de la primera fila de datos
    if (d.maps.catalog) {
      const f = d.maps.catalog;
      d.body.forEach((r, i) => {
        const row = firstRow + i;
        const code = get(r, f.code);
        const supplier = get(r, f.supplier);
        const original = get(r, f.originalName).replace(FC_SUFFIX, "").trim();
        const name = original || [get(r, f.material), get(r, f.dims), get(r, f.variant)].filter(Boolean).join(" · ");
        if (!code) return void out.issues.push({ sheet: s.sheet, row, error: "Falta el Código interno" });
        if (!name) return void out.issues.push({ sheet: s.sheet, row, error: `Falta el nombre (código ${code})` });
        if (!supplier) return void out.issues.push({ sheet: s.sheet, row, error: `Falta el proveedor (código ${code})` });
        const rawPrice = f.priceNet === null ? null : r[f.priceNet];
        const hasPrice = rawPrice !== null && rawPrice !== undefined && cell(rawPrice) !== "";
        const price = hasPrice ? normalizeMoney(rawPrice) : null;
        if (hasPrice && price === null) return void out.issues.push({ sheet: s.sheet, row, error: `Precio no válido: ${cell(rawPrice)} (código ${code})` });
        const stateText = [get(r, f.priceState), get(r, f.priceStateOrig)].filter(Boolean).join(" · ");
        const family = opt(get(r, f.family));
        const sub = opt(get(r, f.subfamily));
        out.offers.push({
          ...DEFAULTS,
          source: "catalog",
          sheet: s.sheet,
          row,
          supplierName: supplier,
          externalId: code,
          supplierSku: opt(get(r, f.supplierSku)),
          name,
          family,
          subfamily: sub && sub !== family ? sub : null,
          spec: opt(get(r, f.spec)) ?? opt([get(r, f.dims), get(r, f.variant)].filter(Boolean).join(" · ")),
          material: null, // «Material» del catálogo es el nombre genérico del producto, no la especie de madera
          profile: null,
          unit: normalizeUnit(get(r, f.unit)),
          price,
          priceIsNet: true,
          taxIncluded: price === null ? null : false, // «Coste sin IVA»
          priceStatus: /hist[oó]ric/i.test(stateText) ? "historic" : "unverified",
          priceStateText: opt(stateText),
          asOf: isoDate(f.asOf === null ? "" : r[f.asOf]),
          url: opt(get(r, f.url)),
          notes: opt(get(r, f.notes)),
          dimensions: [],
          fcReference: opt(get(r, f.fc)),
          proposedWoSku: opt(get(r, f.woSku)),
          proposedFavorite: truthy(get(r, f.favorite)) || /FAVORITO WO/i.test(get(r, f.notes)),
          imageNote: null,
          costNet: null,
          condition: null,
          dossierLink: opt(get(r, f.dossierLink)),
          dossierPage: opt(get(r, f.dossierPage)),
        });
      });
    }
    if (d.maps.alternatives) {
      const f = d.maps.alternatives;
      d.body.forEach((r, i) => {
        const row = firstRow + i;
        const code = get(r, f.code);
        const supplier = get(r, f.supplier);
        const sku = get(r, f.supplierSku);
        // Filas de instrucciones del comparador (sin proveedor ni referencia): no son ofertas.
        if (!supplier && !sku) return void out.ignoredNotes++;
        if (!code || !supplier || !sku) return void out.issues.push({ sheet: s.sheet, row, error: `Oferta incompleta (falta código, proveedor o referencia): ${code || "?"} / ${supplier || "?"} / ${sku || "?"}` });
        const rawNet = f.costNet === null ? null : r[f.costNet];
        const net = rawNet === null || rawNet === undefined || cell(rawNet) === "" ? null : normalizeMoney(rawNet);
        const rawPvp = f.pvp === null ? null : r[f.pvp];
        const pvp = rawPvp === null || rawPvp === undefined || cell(rawPvp) === "" ? null : normalizeMoney(rawPvp);
        if (net === null && pvp === null && (cell(rawNet) !== "" || cell(rawPvp) !== "")) return void out.issues.push({ sheet: s.sheet, row, error: `Precio no válido (código ${code}, ref. ${sku})` });
        const variant = get(r, f.variant);
        alternatives.push({
          ...DEFAULTS,
          source: "alternatives",
          sheet: s.sheet,
          row,
          supplierName: supplier,
          externalId: `${code}/${sku}`,
          supplierSku: sku,
          name: [get(r, f.material), variant].filter(Boolean).join(" · ") || `${code} (${sku})`,
          family: null,
          spec: opt(variant),
          material: null,
          profile: null,
          unit: normalizeUnit(get(r, f.unit)),
          // Si el proveedor publica el PVP con IVA, ese es el precio público; el neto queda como dato observado.
          price: pvp ?? net,
          priceIsNet: pvp === null,
          taxIncluded: pvp !== null ? true : net !== null ? false : null,
          priceStatus: "unverified",
          priceStateText: opt(get(r, f.offerState)),
          asOf: isoDate(f.asOf === null ? "" : r[f.asOf]),
          url: opt(get(r, f.url)),
          notes: opt(get(r, f.notes)),
          dimensions: [],
          fcReference: null,
          proposedWoSku: null,
          proposedFavorite: false,
          imageNote: null,
          costNet: pvp !== null ? net : null,
          condition: null,
          groupCode: code,
          equivalence: opt(get(r, f.equivalence)),
          availability: opt(get(r, f.availability)),
        });
      });
    }
    if (d.maps.materials) {
      const f = d.maps.materials;
      d.body.forEach((r, i) => {
        const row = firstRow + i;
        const code = get(r, f.code);
        const name = get(r, f.name);
        const supplier = get(r, f.supplier);
        if (!code) return void out.issues.push({ sheet: s.sheet, row, error: "Falta el Código" });
        if (!name) return void out.issues.push({ sheet: s.sheet, row, error: `Falta el nombre (código ${code})` });
        if (!supplier) return void out.issues.push({ sheet: s.sheet, row, error: `Falta el proveedor (código ${code})` });
        const rawPrice = f.priceNet === null ? null : r[f.priceNet];
        const price = rawPrice === null || rawPrice === undefined || cell(rawPrice) === "" ? null : normalizeMoney(rawPrice);
        if (rawPrice !== null && rawPrice !== undefined && cell(rawPrice) !== "" && price === null) return void out.issues.push({ sheet: s.sheet, row, error: `Precio no válido: ${cell(rawPrice)} (código ${code})` });
        const state = get(r, f.priceState);
        out.offers.push({
          ...DEFAULTS,
          priceStateText: opt(state),
          source: "materials",
          sheet: s.sheet,
          row,
          supplierName: supplier,
          externalId: code,
          supplierSku: null,
          name,
          family: opt(get(r, f.family)),
          spec: opt(get(r, f.spec)),
          material: null,
          profile: null,
          unit: normalizeUnit(get(r, f.unit)),
          price,
          priceIsNet: true,
          taxIncluded: false, // «Precio sin IVA»
          priceStatus: /hist[oó]ric/i.test(state) ? "historic" : "unverified",
          asOf: isoDate(f.asOf === null ? "" : r[f.asOf]),
          url: opt(get(r, f.url)),
          notes: opt(get(r, f.notes)),
          dimensions: [],
          fcReference: opt(get(r, f.fc)),
          proposedWoSku: opt(get(r, f.woSku)),
          proposedFavorite: truthy(get(r, f.favorite)) || /FAVORITO WO/i.test(get(r, f.notes)),
          imageNote: null,
          costNet: null,
          condition: null,
        });
      });
    }
    if (d.maps.captures) {
      const f = d.maps.captures;
      d.body.forEach((r, i) => {
        const row = firstRow + i;
        const id = get(r, f.captureId);
        const name = get(r, f.name);
        const supplier = get(r, f.supplier);
        if (!id) return void out.issues.push({ sheet: s.sheet, row, error: "Falta el ID de captura" });
        if (!name || !supplier) return void out.issues.push({ sheet: s.sheet, row, error: `Falta nombre o proveedor (captura ${id})` });
        const rawPrice = f.pricePublished === null ? "" : cell(r[f.pricePublished]);
        const price = rawPrice === "" ? null : normalizeMoney(r[f.pricePublished!]);
        if (rawPrice !== "" && price === null) return void out.issues.push({ sheet: s.sheet, row, error: `Precio no válido: ${rawPrice} (captura ${id})` });
        const vat = get(r, f.vat).toLowerCase();
        const dims = [f.thickness, f.width, f.length].map((i) => (i === null ? null : Number(String(r[i] ?? "").replace(",", ".")))).filter((n): n is number => n !== null && Number.isFinite(n) && n > 0);
        out.offers.push({
          ...DEFAULTS,
          source: "captures",
          sheet: s.sheet,
          row,
          supplierName: supplier,
          externalId: id,
          supplierSku: opt(get(r, f.supplierSku)),
          name,
          family: opt(get(r, f.family)),
          spec: null,
          material: opt(get(r, f.material)),
          profile: opt(get(r, f.profile)),
          unit: normalizeUnit(get(r, f.unit)),
          price,
          priceIsNet: false,
          taxIncluded: /incluid|con iva|iva inc/.test(vat) ? true : /sin iva|no incluid|excluid/.test(vat) ? false : null,
          priceStatus: "unverified",
          asOf: isoDate(f.asOf === null ? "" : r[f.asOf]),
          url: opt(get(r, f.url)),
          notes: null,
          dimensions: dims,
          fcReference: opt(get(r, f.fc)),
          proposedWoSku: opt(get(r, f.woCode)),
          proposedFavorite: truthy(get(r, f.favorite)),
          imageNote: opt(get(r, f.imageUrl)) ? `Foto de origen (${get(r, f.imageState) || "permiso pendiente"}): no se importa` : null,
          costNet: f.cost === null ? null : normalizeMoney(r[f.cost]),
          condition: opt(get(r, f.condition)),
        });
      });
    }
    if (d.maps.suppliers) {
      const f = d.maps.suppliers;
      for (const r of d.body) {
        const name = get(r, f.name);
        if (name) out.suppliers.push({ name, url: opt(get(r, f.url)), status: opt(get(r, f.status)), next: opt(get(r, f.next)) });
      }
    }
  }

  // «Materiales» y «Catálogo» describen lo mismo: si existe Catálogo, manda (es la hoja completa) y no se cuenta dos veces.
  const catalogKeys = new Set(out.offers.filter((o) => o.source === "catalog").map((o) => `${supplierSlug(o.supplierName)}::${o.externalId}`));
  if (catalogKeys.size) {
    const before = out.offers.length;
    out.offers = out.offers.filter((o) => !(o.source === "materials" && catalogKeys.has(`${supplierSlug(o.supplierName)}::${o.externalId}`)));
    out.coveredByCatalog = before - out.offers.length;
  }
  // «Ofertas»: si el mismo proveedor y referencia ya está como oferta principal, solo aporta datos (disponibilidad, equivalencia…).
  const bySku = new Map<string, ParsedOffer>();
  for (const o of out.offers) if (o.supplierSku) bySku.set(`${supplierSlug(o.supplierName)}::${o.supplierSku}`, o);
  for (const a of alternatives) {
    const key = `${supplierSlug(a.supplierName)}::${a.supplierSku}`;
    const main = bySku.get(key);
    if (main) {
      out.mergedAlternatives++;
      main.availability = main.availability ?? a.availability;
      main.equivalence = main.equivalence ?? a.equivalence;
      main.groupCode = main.groupCode ?? a.groupCode;
      // Misma referencia con otra condición (p. ej. «oferta 3 uds»): no es otro producto, se anota como dato del mismo.
      if (main.source === "alternatives" && a.price !== null) {
        const tier = `${a.priceStateText ?? "Otra condición"} (${a.name}): ${a.price} € ${a.taxIncluded ? "IVA incl." : "sin IVA"}`;
        main.notes = [main.notes, tier].filter(Boolean).join(" | ");
      }
    } else {
      out.offers.push(a);
      bySku.set(key, a);
    }
  }
  return out;
}

export const EXPECTED_MASTER_FILE = /^WOOD_ORIGEN_Catalogo_Maestro/i;
