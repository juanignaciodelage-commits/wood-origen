import { describe, expect, it } from "vitest";
import { SupplierAccessError } from "@/core/application/ports/purchasing-ports";
import type { HttpFetcher, SupplierAdapter } from "@/core/application/ports/purchasing-ports";
import { SupplierSyncService } from "@/core/application/purchasing/sync-service";
import { buildNormalized } from "@/core/domain/purchasing/normalized-product";
import { getAdapter } from "@/core/infrastructure/suppliers/registry";
import { virutaliaCategoryKey } from "@/core/infrastructure/suppliers/virutalia/parser";
import { CAT26, createPurchasingApp, FakeClock, FakeFetcher, fixture, LEAF_URLS, virutaliaRoutes, virutaliaSiteRoutes } from "./purchasing-helpers";

const DAY = 86_400_000;

async function setup() {
  const fetcher = new FakeFetcher(virutaliaSiteRoutes());
  const app = createPurchasingApp(fetcher, new FakeClock());
  await app.admin.ensureRegistered();
  const supplier = (await app.suppliers.getBySlug("virutalia"))!;
  return { ...app, fetcher, supplier };
}

describe("descubrimiento de catálogo (vista previa)", () => {
  it("descubre portada → 7 categorías raíz → subcategorías, cuenta productos y NO extrae fichas", async () => {
    const t = await setup();
    const { run } = await t.sync.discover(t.supplier.id, { trigger: "manual" });
    expect(run.kind).toBe("discover");
    expect(run.status).toBe("completed");
    expect(await t.products.list()).toHaveLength(0);
    const tree = await t.admin.listCategories(t.supplier.id);
    const roots = tree.nodes.filter((n) => !n.parentKey);
    expect(roots.map((n) => n.key)).toEqual(expect.arrayContaining(["id:19", "id:20", "id:21", "id:22", "id:23", "id:24", "id:25"]));
    expect(roots.some((n) => n.url === "https://virutalia.com/")).toBe(false); // la portada no es una categoría
    const root21 = tree.nodes.find((n) => n.key === "id:21")!;
    expect(root21).toMatchObject({ kind: "branch", childCount: 5, name: expect.stringContaining("Tarimas") });
    expect(tree.nodes.filter((n) => n.parentKey === "id:21").map((n) => n.key).sort()).toEqual(["id:38", "id:39", "id:40", "id:41", "id:42"]);
    const leaf38 = tree.nodes.find((n) => n.key === "id:38")!;
    expect(leaf38.kind).toBe("leaf");
    expect(leaf38.productCount).toBeGreaterThan(2);
    expect(tree.nodes.find((n) => n.key === "id:26")?.productCount).toBe(17);
    expect(root21.totalProducts).toBe(tree.nodes.filter((n) => n.parentKey === "id:21").reduce((s, n) => s + (n.productCount ?? 0), 0));
    expect((await t.suppliers.get(t.supplier.id))!.discoveredAt).not.toBeNull();
    // solo se piden páginas de categoría: ninguna ficha /articulo/
    expect(t.fetcher.requests.some((u) => u.includes("/articulo/"))).toBe(false);
  });

  it("la clave de categoría ignora el slug (jardinera-madera/23 = jardinera-exterior/23)", () => {
    expect(virutaliaCategoryKey("https://virutalia.com/catalogo/jardinera-madera/23")).toBe("id:23");
    expect(virutaliaCategoryKey("https://virutalia.com/catalogo/jardinera-exterior/23")).toBe("id:23");
    expect(virutaliaCategoryKey("https://virutalia.com/catalogo/prod/juego-infantil/26")).toBe("id:26");
  });

  it("redescubrir no duplica categorías ni pierde la selección", async () => {
    const t = await setup();
    await t.sync.discover(t.supplier.id, { trigger: "manual" });
    const before = await t.admin.listCategories(t.supplier.id);
    const leaf = before.nodes.find((n) => n.key === "id:38")!;
    await t.admin.selectCategories(t.supplier.id, { ids: [leaf.id], selected: true }, "ana");
    t.clock.advance(DAY);
    await t.sync.discover(t.supplier.id, { trigger: "manual" });
    const after = await t.admin.listCategories(t.supplier.id);
    expect(after.nodes).toHaveLength(before.nodes.length);
    expect(after.nodes.find((n) => n.key === "id:38")!.selected).toBe(true);
  });

  it("seleccionar una rama selecciona sus subcategorías y calcula la estimación", async () => {
    const t = await setup();
    await t.sync.discover(t.supplier.id, { trigger: "manual" });
    const tree = await t.admin.listCategories(t.supplier.id);
    const root21 = tree.nodes.find((n) => n.key === "id:21")!;
    const sel = await t.admin.selectCategories(t.supplier.id, { ids: [root21.id], selected: true }, "ana");
    expect(sel.nodes.filter((n) => n.parentKey === "id:21").every((n) => n.selected)).toBe(true);
    expect(sel.totals.selectedLeaves).toBe(5);
    expect(sel.totals.productsToImport).toBe(root21.totalProducts);
    expect(sel.estimate.requests).toBe(5 + root21.totalProducts);
    const none = await t.admin.selectCategories(t.supplier.id, { ids: [root21.id], selected: false }, "ana");
    expect(none.totals.selectedLeaves).toBe(0);
  });

  it("el descubrimiento es reanudable por lotes", async () => {
    const t = await setup();
    const first = await t.sync.discover(t.supplier.id, { trigger: "manual", maxItems: 3 });
    expect(first.run.status).toBe("paused");
    let last = first;
    for (let i = 0; i < 30 && last.resumable; i++) last = await t.sync.discover(t.supplier.id, { trigger: "manual", maxItems: 3 });
    expect(last.run.id).toBe(first.run.id);
    expect(last.run.status).toBe("completed");
    expect((await t.admin.listCategories(t.supplier.id)).totals.categories).toBeGreaterThanOrEqual(13);
  });
});

describe("sincronización por categorías seleccionadas", () => {
  async function discovered() {
    const t = await setup();
    await t.sync.discover(t.supplier.id, { trigger: "manual" });
    return t;
  }

  it("sincroniza solo las seleccionadas, deduplica entre categorías y cuenta como sincronización", async () => {
    const t = await discovered();
    const tree = await t.admin.listCategories(t.supplier.id);
    const pick = ["id:26", "id:38", "id:39"].map((k) => tree.nodes.find((n) => n.key === k)!.id);
    await t.admin.selectCategories(t.supplier.id, { ids: pick, selected: true }, "ana");
    t.fetcher.requests = [];
    const { run } = await t.sync.run(t.supplier.id, { trigger: "manual", useSelectedCategories: true });
    expect(run.status).toBe("completed");
    const requested = t.fetcher.requests.filter((u) => !u.includes("/articulo/"));
    expect(requested.sort()).toEqual([CAT26, LEAF_URLS["38"], LEAF_URLS["39"]].sort());
    // 39 es un clon de 26: los mismos 17 productos NO se duplican
    const all = await t.products.list({ supplierId: t.supplier.id });
    expect(new Set(all.map((p) => p.externalId)).size).toBe(all.length);
    expect(all.length).toBe(17 + (tree.nodes.find((n) => n.key === "id:38")!.productCount ?? 0));
    expect(run.stats.markedAbsent).toBe(0);
    const s = (await t.suppliers.get(t.supplier.id))!;
    expect(s.lastSyncAt).not.toBeNull();
    const after = await t.admin.listCategories(t.supplier.id);
    expect(after.nodes.find((n) => n.key === "id:38")!.lastSyncAt).not.toBeNull();
    expect(after.nodes.find((n) => n.key === "id:40")!.lastSyncAt).toBeNull();
  });

  it("una categoría concreta se sincroniza individualmente y no cuenta como sincronización completa", async () => {
    const t = await discovered();
    const tree = await t.admin.listCategories(t.supplier.id);
    const leaf = tree.nodes.find((n) => n.key === "id:26")!;
    const { run } = await t.sync.run(t.supplier.id, { trigger: "manual", categoryIds: [leaf.id] });
    expect(run.stats.created).toBe(17);
    expect((await t.suppliers.get(t.supplier.id))!.lastSyncAt).toBeNull();
    await expect(t.sync.run(t.supplier.id, { trigger: "manual", categoryIds: ["no-existe"] })).rejects.toMatchObject({ code: "validation_error" });
  });

  it("con categorías descubiertas pero ninguna seleccionada, el cron sincroniza el proveedor entero (URLs de arranque)", async () => {
    const t = await discovered();
    t.fetcher.requests = [];
    await t.sync.runDue({ maxMs: 40_000 });
    expect(t.fetcher.requests[0]).toBe(CAT26);
  });
});

describe("gestión de proveedores: pausar, archivar, restaurar", () => {
  it("pausado: el cron lo ignora pero conserva todo; archivado: oculto, sin sincronizar y fuera del catálogo; restaurable", async () => {
    const t = await setup();
    await t.sync.run(t.supplier.id, { trigger: "manual" });
    expect(await t.products.list()).toHaveLength(17);

    await t.admin.setSupplierStatus(t.supplier.id, "paused", "ana");
    t.clock.advance(2 * DAY);
    expect(t.sync.isDue((await t.suppliers.get(t.supplier.id))!)).toBe(false);
    expect(await t.sync.runDue({ maxMs: 40_000 })).toHaveLength(0);
    expect((await t.admin.listProducts({})).total).toBe(17);

    await t.admin.setSupplierStatus(t.supplier.id, "archived", "ana");
    await expect(t.sync.run(t.supplier.id, { trigger: "manual" })).rejects.toMatchObject({ code: "conflict" });
    expect((await t.admin.listSuppliers()).map((s) => s.slug)).not.toContain("virutalia");
    expect((await t.admin.listSuppliers({ includeArchived: true })).find((s) => s.slug === "virutalia")).toMatchObject({ status: "archived", productCount: 17 });
    expect((await t.admin.listProducts({})).total).toBe(0);
    expect((await t.admin.listProducts({ includeArchived: true })).total).toBe(17);
    expect(await t.products.list()).toHaveLength(17); // nada se borró

    await t.admin.setSupplierStatus(t.supplier.id, "active", "ana");
    expect((await t.admin.listProducts({})).total).toBe(17);
    expect(t.sync.isDue((await t.suppliers.get(t.supplier.id))!)).toBe(true);
  });

  it("historial de errores por proveedor", async () => {
    const t = await setup();
    t.fetcher.routes = { [CAT26]: () => new SupplierAccessError("blocked", "Acceso denegado (403)", CAT26, 403) };
    await t.sync.run(t.supplier.id, { trigger: "manual", onlyUrls: [CAT26] });
    const inc = await t.admin.listIncidents(t.supplier.id);
    expect(inc).toEqual([expect.objectContaining({ kind: "blocked", url: CAT26 })]);
    const row = (await t.admin.listSuppliers()).find((s) => s.slug === "virutalia")!;
    expect(row.compatibility).toMatchObject({ status: "blocked" });
    expect(row.lastRun?.status).toBe("blocked");
  });
});

describe("reanudación de trabajos programados (cron)", () => {
  it("runDue se interrumpe por tiempo y, tras «reiniciar» el proceso (servicio nuevo, mismos datos), reanuda la MISMA ejecución", async () => {
    const t = await setup();
    await t.sync.run(t.supplier.id, { trigger: "manual" });
    t.clock.advance(9 * DAY); // vuelve a tocar y las fichas (7 días) caducan: hay que releer 17
    t.fetcher.routes = virutaliaRoutes({ priceOverrides: { "3363": "260.00" } });
    const slow = t.fetcher.get.bind(t.fetcher);
    t.fetcher.get = async (u) => (t.clock.advance(1000), slow(u)); // cada lectura "tarda" 1 s

    const first = (await t.sync.runDue({ maxMs: 5000 }))[0];
    expect(first.run.status).toBe("paused");
    expect(first.resumable).toBe(true);
    expect(first.run.finishedAt).toBeNull();

    // «Reinicio»: un servicio completamente nuevo sobre los mismos repositorios (el cursor está en el almacén, no en memoria)
    const restarted = new SupplierSyncService(t.suppliers, t.products, t.history, t.runs, t.lock, t.categories, getAdapter, () => t.fetcher, t.clock, t.ids);
    let last = first;
    for (let i = 0; i < 20 && last.resumable; i++) last = (await restarted.runDue({ maxMs: 6000 }))[0];
    expect(last.run.id).toBe(first.run.id);
    expect(last.run.status).toBe("completed");
    expect(last.run.invocations).toBeGreaterThanOrEqual(3);
    expect(last.run.stats.priceChanges).toBe(1);
    expect((await t.products.getByExternal(t.supplier.id, "3363"))!.data.pricing.supplierPublic.amount).toBe("260.00");
    expect(await t.products.list()).toHaveLength(17); // sin duplicados tras reanudar
    expect((await t.suppliers.get(t.supplier.id))!.lastSyncStatus).toBe("completed");
  });

  it("una ejecución pausada hace más de 2 días se descarta y se empieza otra (no se arrastran cursores viejos)", async () => {
    const t = await setup();
    const first = await t.sync.run(t.supplier.id, { trigger: "cron", maxItems: 2 });
    expect(first.run.status).toBe("paused");
    t.clock.advance(3 * DAY);
    expect(await t.sync.resumableRun(t.supplier.id)).toBeNull();
  });
});
describe("actualización de precios con caché", () => {
  /** Adaptador de prueba: el listado NO publica precio (solo la ficha lo hace), como en muchas webs genéricas. */
  const noPriceListing: SupplierAdapter = {
    key: "demo",
    version: "1",
    detectKind: (url) => (url.endsWith("/cat") ? "category" : "product"),
    readCategory: () => ({
      title: "Cat",
      subcategories: [],
      items: [{ url: "https://demo.example/p/1", externalId: "p1", hint: { name: "Producto 1", price: null, currency: null, taxIncluded: null, availabilityLabel: null, imageUrl: null, originalReference: null } }],
      nextPageUrl: null,
    }),
    readProduct: (url, html, _path, ctx) =>
      buildNormalized(
        { supplier: { id: ctx.supplier.id, name: "Demo" }, externalId: "p1", name: "Producto 1", url, extraction: { extractedAt: ctx.now().toISOString(), source: { kind: "html", url, adapter: "demo", adapterVersion: "1" } } },
        { pricing: { supplierPublic: { amount: html, currency: "EUR", taxIncluded: true, taxRatePct: null, priceUnit: "unit", previousAmount: null }, professionalCost: null, woodOrigenSale: null } },
      ),
  };

  it("si el listado no trae precio, la ficha se relee en cada ejecución diaria (no se queda con un precio de hace días)", async () => {
    const fetcher = new FakeFetcher({ "https://demo.example/cat": "x", "https://demo.example/p/1": "10.00" });
    const app = createPurchasingApp(fetcher, new FakeClock());
    const sync = new SupplierSyncService(app.suppliers, app.products, app.history, app.runs, app.lock, app.categories, () => noPriceListing, () => fetcher as HttpFetcher, app.clock, app.ids);
    const s = await app.admin.addSupplier({ url: "https://demo.example/cat", name: "Demo", confirmAuthorized: true }, "ana");
    await sync.run(s.id, { trigger: "manual" });
    fetcher.routes["https://demo.example/p/1"] = "12.50";
    app.clock.advance(DAY - 1000); // < 24 h: una ejecución diaria disparada "un poco antes" no puede quedarse con el precio viejo
    app.clock.advance(-3 * 3_600_000);
    const { run } = await sync.run(s.id, { trigger: "cron" });
    const p = (await app.products.getByExternal(s.id, "p1"))!;
    expect(p.data.pricing.supplierPublic.amount).toBe("12.50");
    expect(run.stats.priceChanges).toBe(1);
  });

  it("si el listado SÍ trae precio, el precio se actualiza sin releer la ficha (cambio detectado en el listado)", async () => {
    const t = await setup();
    await t.sync.run(t.supplier.id, { trigger: "manual", onlyUrls: [CAT26] });
    t.fetcher.routes = virutaliaRoutes({ categoryHtml: undefined });
    const changed = (await import("./purchasing-helpers")).fixture("category-26.html").replace("price:226.40", "price:240.00");
    t.fetcher.routes = virutaliaRoutes({ categoryHtml: changed });
    t.clock.advance(DAY);
    t.fetcher.requests = [];
    const { run } = await t.sync.run(t.supplier.id, { trigger: "manual", onlyUrls: [CAT26] });
    expect(run.stats.priceChanges).toBe(1);
    expect(t.fetcher.requests).toEqual([CAT26]);
  });
});
