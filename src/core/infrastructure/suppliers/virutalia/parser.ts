/**
 * Parser de Virutalia (funciones puras sobre el HTML; testeables con fixtures).
 *
 * Estructura REAL observada en https://virutalia.com (no se inventan selectores):
 *  - Categoría raíz  /catalogo/{slug}/{id}      → rejilla `.categorias-grid a.cat-btn` con subcategorías.
 *  - Categoría hoja  /catalogo/prod/{slug}/{id} → script inline `const productData=[{id,name,price,iva,status,img,details,buySku}]`
 *                                                 (todos los productos; la paginación de 8 en 8 es solo del navegador).
 *  - Ficha           /articulo/{slug}/{id}      → `h1#main-title-product`, `.price-tag`, `.product-description`,
 *                                                 galería, `.picto-measure`, `.status-badges` y accesorios en otro `productData`.
 */
import * as cheerio from "cheerio";
import type { CategoryPage } from "../../../application/ports/purchasing-ports";
import { normalizeMoney } from "../../../domain/purchasing/money";
import { buildNormalized, type NormalizedProduct } from "../../../domain/purchasing/normalized-product";
import type { ListingHint } from "../../../domain/purchasing/entities";
import { availabilityFromText, collapse, inferAttributes, inferDimensions, inferPriceUnit } from "../../../domain/purchasing/infer";
import { extractAssignedLiterals } from "./js-literal";

export const VIRUTALIA_ADAPTER_VERSION = "1.0.0";

interface RawListed {
  id?: unknown;
  name?: unknown;
  price?: unknown;
  iva?: unknown;
  status?: unknown;
  img?: unknown;
  details?: unknown;
  buySku?: unknown;
}

function baseUrl($: cheerio.CheerioAPI, pageUrl: string): string {
  const href = $("base[href]").attr("href");
  try {
    return href ? new URL(href, pageUrl).toString() : pageUrl;
  } catch {
    return pageUrl;
  }
}

const abs = (href: string | undefined, base: string): string | null => {
  if (!href || href === "#" || href.startsWith("javascript:")) return null;
  try {
    return new URL(href, base).toString();
  } catch {
    return null;
  }
};

const trailingId = (url: string) => /\/(\d+)\/?$/.exec(new URL(url).pathname)?.[1] ?? null;

function listedItems($: cheerio.CheerioAPI, base: string) {
  const scripts = $("script:not([src])")
    .toArray()
    .map((s) => $(s).html() ?? "")
    .filter((t) => t.includes("productData"));
  const arrays = scripts.flatMap((t) => extractAssignedLiterals(t, "productData")).filter(Array.isArray) as RawListed[][];
  return arrays.map((arr) =>
    arr.flatMap((raw) => {
      const id = raw.id === undefined || raw.id === null ? null : String(raw.id).trim();
      const name = typeof raw.name === "string" ? collapse(raw.name) : null;
      const url = typeof raw.details === "string" ? abs(raw.details, base) : null;
      if (!id || !name || !url) return [];
      const status = typeof raw.status === "string" && raw.status.trim() ? raw.status.trim() : null;
      const sku = typeof raw.buySku === "string" && raw.buySku.trim() ? raw.buySku.trim() : null;
      const hint: ListingHint = {
        name,
        price: normalizeMoney(raw.price),
        currency: "EUR", // el sitio publica en euros (símbolo € en cada precio)
        taxIncluded: raw.iva === true ? true : null,
        availabilityLabel: status,
        imageUrl: typeof raw.img === "string" ? abs(raw.img, base) : null,
        originalReference: sku,
      };
      return [{ externalId: id, url, hint }];
    }),
  );
}

/** Clave estable de categoría: el id numérico final (los slugs varían entre menús: jardinera-madera/23 = jardinera-exterior/23). */
export function virutaliaCategoryKey(url: string): string | null {
  try {
    const id = /\/catalogo\/(?:prod\/)?[^/]+\/(\d+)\/?$/.exec(new URL(url).pathname)?.[1];
    return id ? `id:${id}` : null;
  } catch {
    return null;
  }
}

export function detectVirutaliaPage(html: string): "category" | "product" | "unknown" {
  const $ = cheerio.load(html);
  if ($(".featured-product-container").length) return "product";
  if ($("#productsGrid").length || $(".categorias-grid .cat-btn").length) return "category";
  // Portada: los accesos a las categorías raíz están en el bloque «catalogo-grid» y en el menú desplegable.
  if ($(".catalogo-grid a.cat-btn").length || $(".dropdown-menu a[href*=\"catalogo/\"]").length) return "category";
  return "unknown";
}

export function parseVirutaliaCategory(html: string, pageUrl: string): CategoryPage {
  const $ = cheerio.load(html);
  const base = baseUrl($, pageUrl);
  const title = collapse($("h1#main-title-product").first().text()) || null;

  const lists = listedItems($, base);
  const fromGrid = (sel: string) =>
    $(sel)
      .toArray()
      .flatMap((a) => {
        const url = abs($(a).attr("href"), base);
        const name = collapse($(a).find("span").first().text()) || collapse($(a).text());
        return url && name && /\/catalogo\//.test(url) ? [{ url, name, externalId: trailingId(url) }] : [];
      });
  let subcategories = fromGrid(".categorias-grid a.cat-btn");
  // Sin subcategorías propias ni productos (portada): se usan las categorías raíz. En una categoría con productos, el bloque
  // «Otros productos» enlaza a otras raíces y NO son hijas, por eso no se usa.
  if (subcategories.length === 0 && lists.length === 0) {
    const seen = new Set<string>();
    subcategories = [...fromGrid(".catalogo-grid a.cat-btn"), ...fromGrid(".dropdown-menu a")].filter((s) => (s.externalId && !seen.has(s.externalId) ? (seen.add(s.externalId), true) : false));
  }
  return { title, subcategories, items: lists[0] ?? [], nextPageUrl: null };
}

export function parseVirutaliaProduct(
  html: string,
  pageUrl: string,
  categoryPath: string[],
  ctx: { supplier: { id: string; name: string }; extractedAt: string },
  hint?: ListingHint,
): NormalizedProduct {
  const $ = cheerio.load(html);
  const base = baseUrl($, pageUrl);
  const name = collapse($("h1#main-title-product").first().text());
  const cartId = /addToCart\(\s*['"]?(\d+)/.exec($(".btn-add-cart").attr("onclick") ?? "")?.[1] ?? null;
  const externalId = cartId ?? trailingId(pageUrl);
  if (!name) throw new Error("Ficha sin nombre (h1#main-title-product)");
  if (!externalId) throw new Error("Ficha sin identificador estable");

  $(".product-description br").replaceWith(" ");
  const description = collapse($(".product-description").text()).slice(0, 4000) || null;

  const priceText = collapse($(".price-tag").first().text());
  const priceMatch = /(\d[\d.]*(?:,\d+)?)\s*(?:€|eur)/i.exec(priceText);
  const amount = priceMatch ? normalizeMoney(priceMatch[1]) : null;
  const taxIncluded = /iva\s+incluido|iva\s+inc/i.test(priceText) ? true : /sin\s+iva|\+\s*iva|iva\s+no\s+incluido/i.test(priceText) ? false : null;

  const images: NormalizedProduct["images"] = [];
  const seen = new Set<string>();
  const addImg = (src: string | undefined, role: "main" | "gallery") => {
    const u = abs(src, base);
    if (u && !seen.has(u)) {
      seen.add(u);
      images.push({ url: u, role: images.length === 0 ? "main" : role, alt: null });
    }
  };
  addImg($("#mainFeaturedImage").attr("src"), "main");
  $(".thumb-strip img").each((_, el) => addImg($(el).attr("src"), "gallery"));
  if (images[0]) images[0].alt = name;

  const specs = $(".picto-measure")
    .toArray()
    .flatMap((el) => {
      const label = collapse($(el).find(".picto-measure__label").text());
      const value = collapse($(el).find(".picto-measure__value").text());
      // El sitio rellena con ceros las medidas que no aplican: no se publican como dato.
      return label && value && /[1-9]/.test(value) ? [{ label, value }] : [];
    });

  const badge = collapse($(".status-badges .badge").first().text()) || null;

  const documents = $("main a[href$='.pdf' i]")
    .toArray()
    .flatMap((a) => {
      const url = abs($(a).attr("href"), base);
      return url ? [{ title: collapse($(a).text()) || null, url, type: "pdf" }] : [];
    });

  const accessoryLists = listedItems($, base);
  const accessories = (accessoryLists[0] ?? []).map((a) => ({
    externalId: a.externalId,
    name: a.hint.name,
    url: a.url,
    originalReference: a.hint.originalReference,
    publicPrice: a.hint.price,
  }));

  return buildNormalized(
    {
      supplier: ctx.supplier,
      externalId,
      name,
      url: pageUrl,
      extraction: { extractedAt: ctx.extractedAt, source: { kind: "html", url: pageUrl, adapter: "virutalia", adapterVersion: VIRUTALIA_ADAPTER_VERSION } },
    },
    {
      // La referencia de compra (buySku) solo se publica en los listados: llega vía `hint`.
      originalReference: hint?.originalReference ?? null,
      description,
      categories: categoryPath.map((n) => ({ externalId: null, name: n, url: null })),
      attributes: inferAttributes(name, description),
      dimensions: inferDimensions(name),
      specs,
      commercialUnit: inferPriceUnit(description),
      pricing: {
        supplierPublic: { amount, currency: amount ? "EUR" : null, taxIncluded: amount ? taxIncluded : null, taxRatePct: null, priceUnit: inferPriceUnit(description), previousAmount: null },
        professionalCost: null,
        woodOrigenSale: null,
      },
      availability: { status: availabilityFromText(badge ?? hint?.availabilityLabel ?? null), label: badge ?? hint?.availabilityLabel ?? null, stock: null, leadTimeDays: null, leadTimeText: null },
      images,
      documents,
      accessories,
    },
  );
}
