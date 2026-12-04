/**
 * Adaptador genérico: sirve para CUALQUIER web que publique sus productos con datos estructurados estándar
 * (schema.org en JSON-LD o microdatos, u OpenGraph de producto). Es lo que permite "pegar una URL y obtener
 * el mismo formato normalizado" sin programar nada.
 *
 * Si la web no publica datos estructurados, el adaptador NO adivina selectores: informa de que no reconoce la
 * página para que se cree un adaptador específico o se importe su tarifa (JSON/CSV/Excel).
 */
import * as cheerio from "cheerio";
import type { AdapterContext, CategoryPage, SupplierAdapter } from "../../../application/ports/purchasing-ports";
import type { ListingHint } from "../../../domain/purchasing/entities";
import { normalizeMoney } from "../../../domain/purchasing/money";
import { buildNormalized, type NormalizedProduct } from "../../../domain/purchasing/normalized-product";
import { availabilityFromText, collapse, inferAttributes, inferDimensions } from "../../../domain/purchasing/infer";

export const GENERIC_ADAPTER_VERSION = "1.0.0";
const MAX_LINKS_PER_PAGE = 80;

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const arr = <T,>(v: T | T[] | undefined | null): T[] => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? collapse(v) : typeof v === "number" ? String(v) : null);
const typesOf = (o: Json) => arr(o["@type"] as string | string[]).map((t) => String(t).replace(/^.*[/#]/, "").toLowerCase());

function jsonLdNodes($: cheerio.CheerioAPI): Json[] {
  const out: Json[] = [];
  const visit = (n: unknown) => {
    if (Array.isArray(n)) return n.forEach(visit);
    if (!isObj(n)) return;
    out.push(n);
    if (n["@graph"]) visit(n["@graph"]);
  };
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      visit(JSON.parse($(el).contents().text()));
    } catch {
      /* JSON-LD mal formado: se ignora ese bloque */
    }
  });
  return out;
}

const AVAIL: Record<string, NormalizedProduct["availability"]["status"]> = {
  instock: "in_stock",
  onlineonly: "in_stock",
  limitedavailability: "in_stock",
  outofstock: "out_of_stock",
  soldout: "out_of_stock",
  discontinued: "out_of_stock",
  preorder: "coming_soon",
  presale: "coming_soon",
  backorder: "on_request",
};
const availabilityOf = (v: unknown) => AVAIL[String(v ?? "").replace(/^.*[/#]/, "").toLowerCase()] ?? availabilityFromText(str(v));

const UNIT_CODES: Record<string, string> = { MTK: "m2", MTR: "ml", MTQ: "m3", C62: "unit", H87: "unit", EA: "unit" };

function imageUrls(v: unknown, base: string): string[] {
  return arr(v as unknown[])
    .map((i) => (isObj(i) ? str(i.url) ?? str(i.contentUrl) : str(i)))
    .flatMap((u) => {
      try {
        return u ? [new URL(u, base).toString()] : [];
      } catch {
        return [];
      }
    });
}

interface OfferInfo {
  amount: string | null;
  currency: string | null;
  taxIncluded: boolean | null;
  unit: string | null;
  availability: NormalizedProduct["availability"]["status"];
}

function readOffer(o: Json): OfferInfo {
  const spec = arr(o.priceSpecification as Json | Json[]).find(isObj);
  const amount = normalizeMoney(o.price ?? o.lowPrice ?? spec?.price);
  const unitCode = str(spec?.unitCode as unknown);
  return {
    amount,
    currency: str(o.priceCurrency) ?? str(spec?.priceCurrency as unknown),
    taxIncluded: typeof spec?.valueAddedTaxIncluded === "boolean" ? spec.valueAddedTaxIncluded : null,
    unit: unitCode ? UNIT_CODES[unitCode.toUpperCase()] ?? null : str(spec?.unitText as unknown),
    availability: availabilityOf(o.availability),
  };
}

function productFromNode(node: Json, pageUrl: string): { externalId: string; name: string } | null {
  const name = str(node.name);
  if (!name) return null;
  const sku = str(node.sku) ?? str(node.productID) ?? str(node.mpn) ?? str(node.gtin13) ?? str(node.gtin);
  if (sku) return { externalId: sku, name };
  let u: URL;
  try {
    u = new URL(str(node.url) ?? pageUrl, pageUrl);
  } catch {
    u = new URL(pageUrl);
  }
  return { externalId: `url:${u.pathname.replace(/\/$/, "")}`, name };
}

function microdataProducts($: cheerio.CheerioAPI): Json[] {
  return $('[itemscope][itemtype*="schema.org/Product"]')
    .toArray()
    .map((el) => {
      const prop = (n: string) => {
        const e = $(el).find(`[itemprop="${n}"]`).first();
        return e.attr("content") ?? e.attr("href") ?? e.attr("src") ?? collapse(e.text());
      };
      return {
        "@type": "Product",
        name: prop("name"),
        sku: prop("sku"),
        description: prop("description"),
        image: prop("image"),
        url: prop("url"),
        offers: { price: prop("price"), priceCurrency: prop("priceCurrency"), availability: prop("availability") },
      } as Json;
    });
}

function ogProduct($: cheerio.CheerioAPI): Json | null {
  const og = (p: string) => $(`meta[property="${p}"]`).attr("content");
  const price = og("product:price:amount") ?? og("og:price:amount");
  if (og("og:type") !== "product" && !price) return null;
  const name = og("og:title");
  if (!name) return null;
  return { "@type": "Product", name, description: og("og:description"), image: og("og:image"), url: og("og:url"), offers: { price, priceCurrency: og("product:price:currency") ?? og("og:price:currency"), availability: og("product:availability") } };
}

function structuredProducts($: cheerio.CheerioAPI): Json[] {
  const ld = jsonLdNodes($).filter((n) => typesOf(n).includes("product"));
  if (ld.length) return ld;
  const micro = microdataProducts($).filter((p) => str(p.name));
  if (micro.length) return micro;
  const og = ogProduct($);
  return og ? [og] : [];
}

function hintOf(item: Json, p: { name: string }, pageUrl: string): ListingHint {
  const offer = arr(item.offers as Json | Json[]).find(isObj);
  const info = offer ? readOffer(offer) : null;
  return {
    name: p.name,
    price: info?.amount ?? null,
    currency: info?.currency ?? null,
    taxIncluded: info?.taxIncluded ?? null,
    availabilityLabel: null,
    imageUrl: imageUrls(item.image, pageUrl)[0] ?? null,
    originalReference: str(item.sku),
  };
}

function listedProducts($: cheerio.CheerioAPI, pageUrl: string) {
  const out = new Map<string, { url: string; externalId: string; hint: ListingHint }>();
  const add = (item: Json, urlHint: string | null) => {
    const p = productFromNode(item, pageUrl);
    const raw = str(item.url) ?? urlHint;
    if (!p || !raw) return;
    try {
      const url = new URL(raw, pageUrl).toString();
      if (!out.has(url)) out.set(url, { url, externalId: p.externalId, hint: hintOf(item, p, pageUrl) });
    } catch {
      /* URL de producto no válida */
    }
  };
  for (const n of jsonLdNodes($).filter((n) => typesOf(n).includes("itemlist"))) {
    for (const el of arr(n.itemListElement as unknown[])) {
      if (!isObj(el)) continue;
      add(isObj(el.item) ? el.item : el, str(el.url));
    }
  }
  if (out.size === 0) {
    const products = structuredProducts($);
    if (products.length > 1) for (const n of products) add(n, null);
  }
  return [...out.values()];
}

const SKIP_PATH = /\/(login|signin|account|cuenta|cart|carrito|checkout|legal|privacy|privacidad|cookies?|contact|contacto|blog|search|buscar|admin|wp-admin|terms|aviso)(\/|$)/i;
const SKIP_EXT = /\.(jpe?g|png|gif|webp|svg|pdf|zip|css|js|ico|xml|mp4)$/i;

function sectionLinks($: cheerio.CheerioAPI, pageUrl: string) {
  const page = new URL(pageUrl);
  const section = page.pathname.replace(/\/[^/]*$/, "/");
  const links = new Map<string, string>();
  $("a[href]").each((_, el) => {
    if (links.size >= MAX_LINKS_PER_PAGE) return;
    let u: URL;
    try {
      u = new URL($(el).attr("href")!, pageUrl);
    } catch {
      return;
    }
    if (u.host !== page.host || u.protocol !== "https:") return;
    u.hash = "";
    if (u.pathname === "/" || u.pathname === page.pathname || SKIP_PATH.test(u.pathname) || SKIP_EXT.test(u.pathname)) return;
    // Solo enlaces dentro de la sección actual (evita rastrear toda la web desde el menú).
    if (section !== "/" && !u.pathname.startsWith(section)) return;
    links.set(u.toString(), collapse($(el).text()));
  });
  return [...links.entries()].map(([url, name]) => ({ url, name: name || url, externalId: null as string | null }));
}

/** Paginación estándar declarada por la propia web: <link rel="next"> o <a rel="next">. */
function nextPage($: cheerio.CheerioAPI, pageUrl: string): string | null {
  const href = $('link[rel="next"]').attr("href") ?? $('a[rel="next"]').attr("href");
  if (!href) return null;
  try {
    const u = new URL(href, pageUrl).toString();
    return u === pageUrl ? null : u;
  } catch {
    return null;
  }
}

export const genericAdapter: SupplierAdapter = {
  key: "generic",
  version: GENERIC_ADAPTER_VERSION,

  detectKind(url, html) {
    const $ = cheerio.load(html);
    const listed = listedProducts($, url).length;
    const products = structuredProducts($);
    if (listed === 0 && products.length === 1) return "product";
    if (listed > 0 || products.length > 1) return "category";
    return sectionLinks($, url).length >= 3 ? "category" : "unknown";
  },

  readCategory(url, html): CategoryPage {
    const $ = cheerio.load(html);
    const items = listedProducts($, url);
    return {
      title: str($("h1").first().text()),
      subcategories: items.length ? [] : sectionLinks($, url),
      items,
      nextPageUrl: nextPage($, url),
    };
  },

  readProduct(url, html, categoryPath, ctx: AdapterContext, hint): NormalizedProduct {
    const $ = cheerio.load(html);
    const node = structuredProducts($)[0];
    const p = node ? productFromNode(node, url) : null;
    if (!node || !p) throw new Error("La página no publica datos estructurados de producto (JSON-LD/microdatos/OpenGraph). Importa su tarifa o crea un adaptador específico.");

    const offers = arr(node.offers as Json | Json[]).filter(isObj);
    const main = offers[0] ? readOffer(offers[0]) : null;
    const description = str(node.description);
    const images = imageUrls(node.image, url);
    const brand = isObj(node.brand) ? str(node.brand.name) : str(node.brand);
    const related = arr(node.isRelatedTo as unknown[]).concat(arr(node.isAccessoryOrSparePartFor as unknown[])).filter(isObj);
    const category = str(node.category);
    const cats = categoryPath.length ? categoryPath : category ? category.split(/[>/]/).map(collapse).filter(Boolean) : [];
    const kind = $('script[type="application/ld+json"]').length ? "json_ld" : $("[itemscope]").length ? "microdata" : "html";
    const inferred = inferAttributes(p.name, description);

    const variants =
      offers.length > 1
        ? offers.map((o, i) => {
            const info = readOffer(o);
            return {
              externalId: str(o.sku) ?? `${p.externalId}#${i + 1}`,
              name: str(o.name) ?? str(o.sku) ?? `Opción ${i + 1}`,
              originalReference: str(o.sku),
              attributes: [],
              publicPrice: { amount: info.amount, currency: info.currency, taxIncluded: info.taxIncluded, taxRatePct: null, priceUnit: info.unit },
              availability: info.availability,
            };
          })
        : [];

    return buildNormalized(
      {
        supplier: ctx.supplier,
        externalId: p.externalId,
        name: p.name,
        url,
        extraction: { extractedAt: ctx.now().toISOString(), source: { kind, url, adapter: "generic", adapterVersion: GENERIC_ADAPTER_VERSION } },
      },
      {
        originalReference: str(node.sku) ?? str(node.mpn) ?? hint?.originalReference ?? null,
        manufacturer: brand,
        description,
        categories: cats.map((n) => ({ externalId: null, name: n, url: null })),
        attributes: { ...inferred, material: str(node.material) ?? inferred.material },
        dimensions: inferDimensions(p.name),
        variants,
        commercialUnit: main?.unit ?? null,
        pricing: {
          supplierPublic: { amount: main?.amount ?? hint?.price ?? null, currency: main?.currency ?? hint?.currency ?? null, taxIncluded: main?.taxIncluded ?? hint?.taxIncluded ?? null, taxRatePct: null, priceUnit: main?.unit ?? null, previousAmount: null },
          professionalCost: null,
          woodOrigenSale: null,
        },
        availability: { status: main?.availability ?? "unknown", label: null, stock: null, leadTimeDays: null, leadTimeText: null },
        images: images.map((u, i) => ({ url: u, role: i === 0 ? ("main" as const) : ("gallery" as const), alt: i === 0 ? p.name : null })),
        accessories: related.flatMap((r) => {
          const name = str(r.name);
          return name ? [{ externalId: str(r.sku), name, url: str(r.url), originalReference: str(r.sku), publicPrice: normalizeMoney(isObj(r.offers) ? r.offers.price : undefined) }] : [];
        }),
      },
    );
  },
};
