/**
 * Conversión URL ⇄ ProductQuery del catálogo de compras. Código puro: lo usan las rutas (servidor) y la pantalla (navegador).
 */
import type { ProductQuery } from "@/core/application/purchasing/purchasing-admin-service";
import { PRODUCT_GROUPS, PRODUCT_SORTS, type ProductGroup, type ProductSort } from "@/core/domain/purchasing/catalog-query";

const num = (v: string | null) => (v !== null && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : undefined);
const flag = (v: string | null) => (v === "1" || v === "true" ? true : undefined);

export function parseProductQuery(sp: URLSearchParams): ProductQuery {
  const sort = sp.get("sort");
  const group = sp.get("group");
  const status = sp.get("status");
  const link = sp.get("link");
  const validation = sp.get("validation");
  const approved = sp.get("approvedForWeb");
  return {
    supplierId: sp.get("supplierId") || undefined,
    q: sp.get("q")?.slice(0, 120) || undefined,
    category: sp.get("category") || undefined,
    species: sp.get("species") || undefined,
    material: sp.get("material") || undefined,
    availability: sp.get("availability") || undefined,
    status: status === "active" || status === "absent" ? status : undefined,
    link: link === "linked" || link === "unlinked" ? link : undefined,
    canonicalMaterialId: sp.get("canonicalMaterialId") || undefined,
    favorite: flag(sp.get("favorite")),
    selected: flag(sp.get("selected")),
    approvedForWeb: approved === "1" ? true : approved === "0" ? false : undefined,
    priceChanged: flag(sp.get("priceChanged")),
    hasPrice: sp.get("hasPrice") === "1" ? true : sp.get("hasPrice") === "0" ? false : undefined,
    priceMin: num(sp.get("priceMin")),
    priceMax: num(sp.get("priceMax")),
    readiness: sp.get("readiness") === "ready" || sp.get("readiness") === "unconfirmed" ? (sp.get("readiness") as "ready" | "unconfirmed") : undefined,
    includeArchived: flag(sp.get("includeArchived")),
    validation: validation === "valid" || validation === "warnings" || validation === "invalid" ? validation : undefined,
    sort: (PRODUCT_SORTS as readonly string[]).includes(sort ?? "") ? (sort as ProductSort) : undefined,
    dir: sp.get("dir") === "desc" ? "desc" : "asc",
    group: (PRODUCT_GROUPS as readonly string[]).includes(group ?? "") ? (group as ProductGroup) : undefined,
    page: num(sp.get("page")),
    pageSize: num(sp.get("pageSize")),
  };
}

export function toSearchParams(q: Record<string, string | number | boolean | undefined | null>): URLSearchParams {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) {
    if (v === undefined || v === null || v === "" || v === false) continue;
    sp.set(k, v === true ? "1" : String(v));
  }
  return sp;
}
