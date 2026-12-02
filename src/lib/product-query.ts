import { PRODUCT_SORTS, type ProductQuery, type ProductSort } from "@/core/application/public/dto";

type Params = URLSearchParams | Record<string, string | string[] | undefined>;

function entries(params: Params): [string, string][] {
  if (params instanceof URLSearchParams) return [...params.entries()];
  return Object.entries(params).flatMap(([k, v]) => (v === undefined ? [] : (Array.isArray(v) ? v : [v]).map((x) => [k, x] as [string, string])));
}

/** Convierte query string (API o searchParams de página) en un ProductQuery. Filtros: `attr.<Etiqueta>=valor`. */
export function parseProductQuery(params: Params): ProductQuery {
  const q: ProductQuery = { attrs: {} };
  for (const [key, value] of entries(params)) {
    if (key === "category") q.category = value;
    else if (key === "q") q.q = value.slice(0, 80);
    else if (key === "sort" && (PRODUCT_SORTS as readonly string[]).includes(value)) q.sort = value as ProductSort;
    else if (key === "page") q.page = Math.max(1, parseInt(value, 10) || 1);
    else if (key === "pageSize") q.pageSize = Math.min(48, Math.max(1, parseInt(value, 10) || 12));
    else if (key.startsWith("attr.")) (q.attrs![key.slice(5)] ??= []).push(value);
  }
  return q;
}
