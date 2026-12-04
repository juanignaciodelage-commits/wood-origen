/**
 * Inferencia CONSERVADORA de atributos desde el texto publicado (nombre y descripción).
 * Solo reconoce términos de una lista cerrada; si no hay coincidencia el valor es null. Nunca inventa.
 */
import type { NormalizedProduct } from "./normalized-product";

const SPECIES: [RegExp, string][] = [
  [/pino\s+flandes/i, "Pino Flandes"],
  [/pino\s+(n[oó]rdico|silvestre|radiata|rojo)/i, "Pino nórdico"],
  [/(?<!\p{L})ip[eé](?!\p{L})/iu, "Ipé"],
  [/bamb[uú]/i, "Bambú"],
  [/abeto/i, "Abeto"],
  [/\bcedro\b/i, "Cedro"],
  [/\broble\b/i, "Roble"],
  [/\bfresno\b/i, "Fresno"],
  [/\bteca\b/i, "Teca"],
  [/\bpino\b/i, "Pino"],
];

export function inferAttributes(name: string, description: string | null): NormalizedProduct["attributes"] {
  const text = `${name} ${description ?? ""}`;
  const species = SPECIES.find(([re]) => re.test(name))?.[1] ?? SPECIES.find(([re]) => re.test((description ?? "").slice(0, 400)))?.[1] ?? null;
  const cl = /autoclave\s*(cl\s?\d)?/i.exec(text);
  const treatment = cl ? (cl[1] ? `Autoclave ${cl[1].replace(/\s/g, "").toUpperCase()}` : "Autoclave") : /termotratad/i.test(text) ? "Termotratado" : null;
  let material: string | null = null;
  if (/madera artificial|composite|\bwpc\b/i.test(text)) material = "Madera artificial";
  else if (/bamb[uú]/i.test(text)) material = "Bambú";
  else if (/cer[aá]mic/i.test(text)) material = "Cerámica";
  else if (species || /\bmadera\b|tarima/i.test(text)) material = "Madera";
  const profile = /(\d)\s*cantos\s+romos/i.test(text) ? `${/(\d)\s*cantos\s+romos/i.exec(text)![1]} cantos romos` : null;
  return { material, species, treatment, profile, finish: null };
}

/** "9,6x2,1 cm" → { label, values:[9.6,2.1], unit:"cm" }. Solo si el texto publica unidad. */
export function inferDimensions(name: string): NormalizedProduct["dimensions"] {
  const m = /(\d+(?:[.,]\d+)?(?:\s*[x×]\s*\d+(?:[.,]\d+)?)+)\s*(cm|mm|m)\b/i.exec(name);
  if (!m) return { label: null, values: [], unit: null };
  return {
    label: `${m[1].replace(/\s+/g, "")} ${m[2].toLowerCase()}`,
    values: m[1].split(/[x×]/i).map((n) => Number(n.trim().replace(",", "."))),
    unit: m[2].toLowerCase() as "cm" | "mm" | "m",
  };
}

/** Unidad de precio si el texto lo dice de forma explícita ("El precio corresponde a 1 m2"). */
export function inferPriceUnit(description: string | null): string | null {
  if (!description) return null;
  const m = /precio\s+(?:corresponde|por|es)\s+(?:a\s+)?(?:1\s*)?(m2|m²|ml|metro\s+lineal|m3|m³|unidad|ud\.?)\b/i.exec(description);
  if (!m) return null;
  const u = m[1].toLowerCase().replace(/\s+/g, " ");
  if (u === "m2" || u === "m²") return "m2";
  if (u === "m3" || u === "m³") return "m3";
  if (u === "ml" || u === "metro lineal") return "ml";
  return "unit";
}

export function availabilityFromText(label: string | null): NormalizedProduct["availability"]["status"] {
  if (!label) return "unknown";
  const s = label.toLowerCase();
  if (/agotad|sin stock|no disponible|out of stock/.test(s)) return "out_of_stock";
  if (/pr[oó]ximamente|coming soon/.test(s)) return "coming_soon";
  if (/en stock|disponible|in stock/.test(s)) return "in_stock";
  if (/consulta|bajo pedido|plazo|on request/.test(s)) return "on_request";
  return "unknown";
}

export const collapse = (s: string) => s.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
