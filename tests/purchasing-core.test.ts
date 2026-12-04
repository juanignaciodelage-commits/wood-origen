import { describe, expect, it } from "vitest";
import { normalizeMoney, samePrice } from "@/core/domain/purchasing/money";
import { assertAuthorizedUrl, hostsForUrl, isPrivateAddress } from "@/core/domain/purchasing/source-policy";
import { normalizedProductSchema } from "@/core/domain/purchasing/normalized-product";
import { extractAssignedLiterals, parseJsLiteral } from "@/core/infrastructure/suppliers/virutalia/js-literal";
import { detectVirutaliaPage, parseVirutaliaCategory, parseVirutaliaProduct } from "@/core/infrastructure/suppliers/virutalia/parser";
import { genericAdapter } from "@/core/infrastructure/suppliers/generic/generic-adapter";
import { parseRobots } from "@/core/infrastructure/suppliers/http/robots";
import { SafeFetcher } from "@/core/infrastructure/suppliers/http/safe-fetcher";
import { isAccessError } from "@/core/application/ports/purchasing-ports";
import { mapTariffRow, isRowError, matrixToRecords, parseCsv } from "@/core/application/purchasing/tariff-import";
import { fixture } from "./purchasing-helpers";

describe("dinero", () => {
  it("normaliza formatos europeos y anglosajones; desconocido = null (nunca 0)", () => {
    expect(normalizeMoney("226,40")).toBe("226.40");
    expect(normalizeMoney("1.159,62 €")).toBe("1159.62");
    expect(normalizeMoney(57.8864)).toBe("57.8864");
    expect(normalizeMoney(22.5)).toBe("22.50");
    expect(normalizeMoney("")).toBeNull();
    expect(normalizeMoney(null)).toBeNull();
    expect(normalizeMoney("consultar")).toBeNull();
  });
  it("compara al céntimo", () => {
    expect(samePrice("57.8864", "57.89")).toBe(true);
    expect(samePrice("57.89", "57.90")).toBe(false);
    expect(samePrice(null, null)).toBe(true);
    expect(samePrice(null, "1.00")).toBe(false);
  });
});

describe("política de fuentes (SSRF)", () => {
  it("solo https y dominios autorizados", () => {
    expect(() => assertAuthorizedUrl("https://virutalia.com/x", ["virutalia.com"])).not.toThrow();
    expect(() => assertAuthorizedUrl("http://virutalia.com/x", ["virutalia.com"])).toThrow();
    expect(() => assertAuthorizedUrl("https://evil.com/x", ["virutalia.com"])).toThrow(/no autorizado/);
    expect(() => assertAuthorizedUrl("https://user:pw@virutalia.com/", ["virutalia.com"])).toThrow();
  });
  it("rechaza direcciones internas aunque estén en la lista", () => {
    for (const u of ["https://localhost/", "https://127.0.0.1/", "https://169.254.169.254/latest", "https://10.0.0.5/", "https://[::1]/", "https://intranet/"]) {
      const host = new URL(u).hostname;
      expect(() => assertAuthorizedUrl(u, [host])).toThrow();
    }
    expect(() => hostsForUrl("https://192.168.1.10/")).toThrow();
    expect(hostsForUrl("https://www.ejemplo.es/catalogo")).toEqual(["ejemplo.es", "www.ejemplo.es"]);
  });
  it("detecta IPs privadas", () => {
    expect(isPrivateAddress("10.1.2.3")).toBe(true);
    expect(isPrivateAddress("172.20.0.1")).toBe(true);
    expect(isPrivateAddress("::ffff:127.0.0.1")).toBe(true);
    expect(isPrivateAddress("fd00::1")).toBe(true);
    expect(isPrivateAddress("93.184.216.34")).toBe(false);
  });
});

describe("literales JS incrustados", () => {
  it("parsea claves sin comillas, comentarios y escapes sin ejecutar código", () => {
    expect(parseJsLiteral(`[{id:"1", name:'A \\'b\\'', price: 2.5, iva: true, x: null}]`)).toEqual([{ id: "1", name: "A 'b'", price: 2.5, iva: true, x: null }]);
    expect(() => parseJsLiteral(`[alert(1)]`)).toThrow();
    expect(() => parseJsLiteral(`[{a: (function(){})()}]`)).toThrow();
  });
  it("extrae asignaciones por nombre", () => {
    const out = extractAssignedLiterals(`const productData=[{id:"1"}]; productData = [{id:"2"}];`, "productData");
    expect(out).toEqual([[{ id: "1" }], [{ id: "2" }]]);
  });
});

describe("Virutalia (fixtures reales)", () => {
  it("categoría 26: 17 productos con id, precio con IVA y referencia", () => {
    const html = fixture("category-26.html");
    expect(detectVirutaliaPage(html)).toBe("category");
    const page = parseVirutaliaCategory(html, "https://virutalia.com/catalogo/prod/juego-infantil/26");
    expect(page.title).toBe("Parques de Madera Infantiles");
    expect(page.items).toHaveLength(17);
    const first = page.items[0];
    expect(first.externalId).toBe("3363");
    expect(first.url).toBe("https://virutalia.com/articulo/columpio-kids-mathias/3363");
    expect(first.hint).toMatchObject({ name: "Columpio KIDS MATHIAS", price: "226.40", currency: "EUR", taxIncluded: true, originalReference: "103645" });
    expect(new Set(page.items.map((i) => i.externalId)).size).toBe(17);
    expect(page.nextPageUrl).toBeNull();
  });

  it("categoría raíz: detecta subcategorías y no mezcla el bloque 'Otros productos'", () => {
    const page = parseVirutaliaCategory(fixture("category-21.html"), "https://virutalia.com/catalogo/tarima-pavimento/21");
    expect(page.items).toHaveLength(0);
    expect(page.subcategories.map((s) => s.name)).toEqual(["Tarimas de Pino Flandes", "Tarimas de Ipé Tropical", "Tarimas de Bambú", "Tarimas de Madera Artificial", "Pavimentos Cerámicos"]);
    expect(page.subcategories[0]).toMatchObject({ url: "https://virutalia.com/catalogo/prod/tarima-pino-flandes/38", externalId: "38" });
  });

  it("ficha columpio: normaliza y deja null lo no publicado", () => {
    const p = parseVirutaliaProduct(fixture("product-3363.html"), "https://virutalia.com/articulo/columpio-kids-mathias/3363", ["Parques de Madera Infantiles"], {
      supplier: { id: "sup_1", name: "Virutalia" },
      extractedAt: "2026-12-04T10:00:00Z",
    });
    expect(normalizedProductSchema.safeParse(p).success).toBe(true);
    expect(p.externalId).toBe("3363");
    expect(p.name).toBe("Columpio KIDS MATHIAS");
    expect(p.pricing.supplierPublic).toMatchObject({ amount: "226.40", currency: "EUR", taxIncluded: true, priceUnit: null, previousAmount: null });
    expect(p.pricing.professionalCost).toBeNull();
    expect(p.pricing.woodOrigenSale).toBeNull();
    expect(p.commercial).toEqual({ fcReference: null, woSku: null });
    expect(p.attributes.species).toBe("Abeto");
    expect(p.attributes.treatment).toBe("Autoclave");
    expect(p.manufacturer).toBeNull();
    expect(p.images[0]).toMatchObject({ role: "main" });
    expect(p.images[0].url).toMatch(/^https:\/\/gamaexteriores\.com\//);
    // Las medidas "0 mm / 0x0 cm / 0.0 m²" que el sitio rellena sin dato no se publican.
    expect(p.specs.map((s) => s.label)).toContain("Medidas máximas");
    expect(p.specs.find((s) => s.label === "Grosor pared")).toBeUndefined();
    expect(p.accessories.length).toBeGreaterThan(5);
    expect(p.accessories[0]).toMatchObject({ externalId: "8233", originalReference: "100997 x 4" });
    expect(p.extraction.source).toMatchObject({ kind: "html", adapter: "virutalia" });
    expect(p.extraction.validation.status).toBe("warnings"); // sin unidad de precio publicada
  });

  it("ficha tarima: unidad de precio solo si el texto la dice; dimensiones y stock", () => {
    const p = parseVirutaliaProduct(fixture("product-44.html"), "https://virutalia.com/articulo/tarima-pino-flandes-autoclave-cl4-9,6x2,1cm/44", ["Tarimas de Pino Flandes"], {
      supplier: { id: "sup_1", name: "Virutalia" },
      extractedAt: "2026-12-04T10:00:00Z",
    });
    expect(p.pricing.supplierPublic).toMatchObject({ amount: "22.69", priceUnit: "m2", taxIncluded: true });
    expect(p.attributes).toMatchObject({ species: "Pino Flandes", treatment: "Autoclave CL4", material: "Madera", profile: "4 cantos romos" });
    expect(p.dimensions).toEqual({ label: "9,6x2,1 cm", values: [9.6, 2.1], unit: "cm" });
    expect(p.availability.status).toBe("in_stock");
  });
});

describe("adaptador genérico (JSON-LD)", () => {
  const ld = (o: unknown) => `<html><head><script type="application/ld+json">${JSON.stringify(o)}</script></head><body><h1>Cat</h1></body></html>`;
  const ctx = { fetcher: { get: async () => { throw new Error("no"); } }, supplier: { id: "s", name: "Otro" , baseUrl: "https://otro.es/"}, now: () => new Date("2026-12-04T10:00:00Z") };
  it("lee un Product con oferta, unidad y disponibilidad", () => {
    const html = ld({ "@context": "https://schema.org", "@type": "Product", name: "Tarima Ipé 14,5x2,1 cm", sku: "IPE-145", brand: { "@type": "Brand", name: "Marca X" }, image: ["https://otro.es/a.jpg"], offers: { "@type": "Offer", price: "48.90", priceCurrency: "EUR", availability: "https://schema.org/InStock", priceSpecification: { valueAddedTaxIncluded: false, unitCode: "MTK" } } });
    expect(genericAdapter.detectKind("https://otro.es/p/ipe", html)).toBe("product");
    const p = genericAdapter.readProduct("https://otro.es/p/ipe", html, ["Tarimas"], ctx);
    expect(normalizedProductSchema.safeParse(p).success).toBe(true);
    expect(p).toMatchObject({ externalId: "IPE-145", manufacturer: "Marca X" });
    expect(p.pricing.supplierPublic).toMatchObject({ amount: "48.90", currency: "EUR", taxIncluded: false, priceUnit: "m2" });
    expect(p.attributes.species).toBe("Ipé");
    expect(p.availability.status).toBe("in_stock");
  });
  it("reconoce un ItemList como categoría", () => {
    const html = ld({ "@type": "ItemList", itemListElement: [{ "@type": "ListItem", url: "https://otro.es/p/1", item: { "@type": "Product", name: "A", sku: "1", offers: { price: 5, priceCurrency: "EUR" } } }] });
    expect(genericAdapter.detectKind("https://otro.es/c", html)).toBe("category");
    const page = genericAdapter.readCategory("https://otro.es/c", html, ctx);
    expect(page.items).toEqual([expect.objectContaining({ externalId: "1", url: "https://otro.es/p/1" })]);
  });
  it("sin datos estructurados NO inventa: informa", () => {
    const html = "<html><body><h1>Hola</h1><p>sin datos</p></body></html>";
    expect(genericAdapter.detectKind("https://otro.es/x", html)).toBe("unknown");
    expect(() => genericAdapter.readProduct("https://otro.es/x", html, [], ctx)).toThrow(/datos estructurados/);
  });
});

describe("robots.txt y lector seguro", () => {
  const robots = parseRobots(`User-agent: *\nDisallow: /admin/\nDisallow: /buscar\nAllow: /admin/publico\nCrawl-delay: 2\n`, "WoodOrigenBot");
  it("aplica Disallow/Allow y crawl-delay", () => {
    expect(robots.isAllowed("/catalogo/x/1")).toBe(true);
    expect(robots.isAllowed("/admin/panel")).toBe(false);
    expect(robots.isAllowed("/admin/publico")).toBe(true);
    expect(robots.isAllowed("/buscar?q=1")).toBe(false);
    expect(robots.crawlDelaySeconds).toBe(2);
  });

  const mkFetch = (routes: Record<string, () => Response>): typeof fetch =>
    (async (input: string | URL | Request) => {
      const url = String(input instanceof Request ? input.url : input);
      const r = routes[url];
      return r ? r() : new Response("nf", { status: 404 });
    }) as typeof fetch;
  const html = (b: string, status = 200) => () => new Response(b, { status, headers: { "content-type": "text/html" } });
  const opts = { allowedHosts: ["virutalia.com"], minIntervalMs: 0, sleep: async () => {}, resolveHost: async () => ["93.184.216.34"] };

  it("respeta robots.txt", async () => {
    const f = new SafeFetcher({ ...opts, fetchImpl: mkFetch({ "https://virutalia.com/robots.txt": html("User-agent: *\nDisallow: /carrito"), "https://virutalia.com/carrito": html("x") }) });
    await expect(f.get("https://virutalia.com/carrito")).rejects.toMatchObject({ kind: "robots" });
  });
  it("un 403 es bloqueo: se registra y no se insiste", async () => {
    const f = new SafeFetcher({ ...opts, fetchImpl: mkFetch({ "https://virutalia.com/robots.txt": html("User-agent: *"), "https://virutalia.com/a": html("no", 403) }) });
    const err = await f.get("https://virutalia.com/a").catch((e) => e);
    expect(isAccessError(err) && err.kind === "blocked" && err.fatal).toBe(true);
  });
  it("un desafío anti-bot (200 con CAPTCHA) también es bloqueo", async () => {
    const f = new SafeFetcher({ ...opts, fetchImpl: mkFetch({ "https://virutalia.com/robots.txt": html(""), "https://virutalia.com/a": html("<html><title>Just a moment...</title></html>") }) });
    await expect(f.get("https://virutalia.com/a")).rejects.toMatchObject({ kind: "blocked" });
  });
  it("429 → rate_limited con Retry-After", async () => {
    const f = new SafeFetcher({ ...opts, fetchImpl: mkFetch({ "https://virutalia.com/robots.txt": html(""), "https://virutalia.com/a": () => new Response("", { status: 429, headers: { "retry-after": "120" } }) }) });
    await expect(f.get("https://virutalia.com/a")).rejects.toMatchObject({ kind: "rate_limited", retryAfterSeconds: 120 });
  });
  it("rechaza dominios no autorizados, redirecciones a otro dominio e IPs internas", async () => {
    const f = new SafeFetcher({ ...opts, fetchImpl: mkFetch({ "https://virutalia.com/robots.txt": html(""), "https://virutalia.com/r": () => new Response("", { status: 302, headers: { location: "https://evil.com/x" } }) }) });
    await expect(f.get("https://evil.com/")).rejects.toMatchObject({ kind: "unauthorized_domain" });
    await expect(f.get("https://virutalia.com/r")).rejects.toMatchObject({ kind: "unauthorized_domain" });
    const internal = new SafeFetcher({ ...opts, resolveHost: async () => ["127.0.0.1"], fetchImpl: mkFetch({}) });
    await expect(internal.get("https://virutalia.com/a")).rejects.toMatchObject({ kind: "unauthorized_domain" });
  });
  it("devuelve la página cuando todo es correcto", async () => {
    const f = new SafeFetcher({ ...opts, fetchImpl: mkFetch({ "https://virutalia.com/robots.txt": html("User-agent: *\nDisallow: /admin/"), "https://virutalia.com/ok": html("<html>ok</html>") }) });
    expect((await f.get("https://virutalia.com/ok")).body).toContain("ok");
  });
});

describe("importación de tarifas", () => {
  const sup = { id: "s1", name: "Proveedor X", baseUrl: "https://x.es/" };
  it("CSV con ; y comillas → productos normalizados con coste separado del precio público", () => {
    const rows = matrixToRecords(parseCsv('Referencia;Nombre;PVP;Coste;Unidad;IVA incluido\nT-1;"Tarima, pino";22,69;15,10;m2;sí\n;Sin ref;1;;;\nT-2;Mal precio;abc;;;'));
    const ok = mapTariffRow(rows[0], 2, sup, "2026-12-04T00:00:00Z", "t.csv");
    expect(isRowError(ok)).toBe(false);
    if (!isRowError(ok)) {
      expect(ok.product.pricing.supplierPublic).toMatchObject({ amount: "22.69", priceUnit: "m2", taxIncluded: true });
      expect(ok.cost).toMatchObject({ amount: "15.10" });
      expect(ok.product.pricing.professionalCost).toBeNull();
    }
    expect(isRowError(mapTariffRow(rows[1], 3, sup, "x", "t.csv"))).toBe(true);
    expect(mapTariffRow(rows[2], 4, sup, "x", "t.csv")).toMatchObject({ error: expect.stringContaining("Precio no válido") });
  });
});
