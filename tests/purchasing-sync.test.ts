import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SupplierAccessError } from "@/core/application/ports/purchasing-ports";
import { CAT26, createPurchasingApp, fixture, FakeClock, FakeFetcher, virutaliaRoutes } from "./purchasing-helpers";

const DAY = 86_400_000;

async function setup(routes = virutaliaRoutes()) {
  const fetcher = new FakeFetcher(routes);
  const app = createPurchasingApp(fetcher, new FakeClock());
  await app.admin.ensureRegistered();
  const supplier = (await app.suppliers.getBySlug("virutalia"))!;
  return { ...app, fetcher, supplier };
}

describe("sincronización de Virutalia (categoría 26)", () => {
  it("primera ejecución: crea 17 productos, historial inicial y solo escribe en tablas de compras", async () => {
    const t = await setup();
    const { run, resumable } = await t.sync.run(t.supplier.id, { trigger: "manual" });
    expect(run.status).toBe("completed");
    expect(resumable).toBe(false);
    expect(run.stats).toMatchObject({ created: 17, updated: 0, errors: 0, priceChanges: 0 });
    expect(run.stats.requests).toBe(18); // 1 categoría + 17 fichas
    const all = await t.products.list({ supplierId: t.supplier.id });
    expect(all).toHaveLength(17);
    expect(new Set(all.map((p) => p.externalId)).size).toBe(17);
    expect((await t.history.listByProduct(all[0].id))).toHaveLength(1);
    expect(all.every((p) => !p.favorite && !p.approvedForWeb && p.linkStatus === "unlinked" && p.data.commercial.woSku === null)).toBe(true);
    expect(readdirSync(t.dir)).toEqual(["purchasing"]); // no toca presupuestos, contenido ni facturas
    expect((await t.suppliers.get(t.supplier.id))!.lastSyncStatus).toBe("completed");
  });

  it("segunda ejecución: sin duplicados, solo pide el listado y no ensucia el historial", async () => {
    const t = await setup();
    await t.sync.run(t.supplier.id, { trigger: "manual" });
    t.clock.advance(DAY);
    t.fetcher.requests = [];
    const { run } = await t.sync.run(t.supplier.id, { trigger: "cron" });
    expect(run.stats).toMatchObject({ created: 0, unchanged: 17, priceChanges: 0 });
    expect(t.fetcher.requests).toEqual([CAT26]);
    expect(await t.products.list()).toHaveLength(17);
    const p = (await t.products.list())[0];
    expect(await t.history.listByProduct(p.id)).toHaveLength(1);
  });

  it("cambio de precio: se registra en el historial y se conservan los campos manuales", async () => {
    const t = await setup();
    await t.sync.run(t.supplier.id, { trigger: "manual" });
    const p = (await t.products.getByExternal(t.supplier.id, "3363"))!;
    await t.admin.updateProduct(p.id, { favorite: true, selectedForQuotes: true }, "ana");
    await t.admin.setProfessionalCost(p.id, { amount: "180,00", priceUnit: "unit" }, "ana");

    const changed = fixture("category-26.html").replace("price:226.40", "price:250.00");
    t.fetcher.routes = virutaliaRoutes({ categoryHtml: changed });
    t.clock.advance(DAY);
    const { run } = await t.sync.run(t.supplier.id, { trigger: "cron" });
    expect(run.stats.priceChanges).toBe(1);
    expect(run.changes).toEqual([expect.objectContaining({ type: "price_change", externalId: "3363", from: "226.40", to: "250.00" })]);

    const after = (await t.products.get(p.id))!;
    expect(after.data.pricing.supplierPublic).toMatchObject({ amount: "250.00", previousAmount: "226.40" });
    expect(after.lastPriceChangeAt).not.toBeNull();
    expect(after.favorite && after.selectedForQuotes).toBe(true);
    expect(after.professionalCost).toMatchObject({ amount: "180.00", confirmedBy: "ana" });
    const h = await t.history.listByProduct(p.id);
    expect(h.map((e) => [e.previousAmount, e.amount])).toEqual([[null, "226.40"], ["226.40", "250.00"]]);
  });

  it("tras 7 días vuelve a leer las fichas pero no registra cambios si no los hay", async () => {
    const t = await setup();
    await t.sync.run(t.supplier.id, { trigger: "manual" });
    t.clock.advance(8 * DAY);
    t.fetcher.requests = [];
    const { run } = await t.sync.run(t.supplier.id, { trigger: "cron" });
    expect(t.fetcher.requests).toHaveLength(18);
    expect(run.stats).toMatchObject({ created: 0, updated: 0, unchanged: 17 });
  });

  it("producto ausente: se marca solo tras una extracción COMPLETA y nunca se borra", async () => {
    const t = await setup();
    await t.sync.run(t.supplier.id, { trigger: "manual" });
    const cat = fixture("category-26.html");
    const without = cat.replace(/\{id:"15532".*?buySku:"109516"\},/, "");
    expect(without).not.toBe(cat);

    // Extracción incompleta (una ficha nueva falla): NO se marca nada.
    const withNewBroken = without.replace('{id:"660"', '{id:"99999", name:"Nuevo roto", price:1.00, iva: true, status: "", img: "", details: "./articulo/roto/99999", buySku:""},{id:"660"');
    t.fetcher.routes = { ...virutaliaRoutes({ categoryHtml: withNewBroken }), "https://virutalia.com/articulo/roto/99999": () => new SupplierAccessError("http", "500", null, 500) };
    t.clock.advance(DAY);
    const partial = await t.sync.run(t.supplier.id, { trigger: "cron" });
    expect(partial.run.status).toBe("partial");
    expect(partial.run.stats.markedAbsent).toBe(0);
    expect((await t.products.getByExternal(t.supplier.id, "15532"))!.status).toBe("active");

    // Extracción completa: se marca como ausente, sin borrar ni perder historial.
    t.fetcher.routes = virutaliaRoutes({ categoryHtml: without });
    t.clock.advance(DAY);
    const full = await t.sync.run(t.supplier.id, { trigger: "cron" });
    expect(full.run.status).toBe("completed");
    expect(full.run.stats.markedAbsent).toBe(1);
    const gone = (await t.products.getByExternal(t.supplier.id, "15532"))!;
    expect(gone.status).toBe("absent");
    expect(gone.absentSince).not.toBeNull();
    expect(await t.history.listByProduct(gone.id)).toHaveLength(1);

    // Reaparece: vuelve a activo.
    t.fetcher.routes = virutaliaRoutes();
    t.clock.advance(DAY);
    await t.sync.run(t.supplier.id, { trigger: "cron" });
    expect((await t.products.getByExternal(t.supplier.id, "15532"))!.status).toBe("active");
  });

  it("una ejecución limitada a una URL (prueba) nunca marca ausentes", async () => {
    const t = await setup();
    await t.sync.run(t.supplier.id, { trigger: "manual" });
    t.fetcher.routes = virutaliaRoutes({ categoryHtml: fixture("category-26.html").replace(/\{id:"15532".*?buySku:"109516"\},/, "") });
    t.clock.advance(DAY);
    const before = (await t.suppliers.get(t.supplier.id))!.lastSyncAt;
    const { run } = await t.sync.run(t.supplier.id, { trigger: "manual", onlyUrls: [CAT26] });
    expect(run.stats.markedAbsent).toBe(0);
    expect((await t.suppliers.get(t.supplier.id))!.lastSyncAt).toBe(before); // una prueba parcial no cuenta como sincronización completa
  });

  it("bloqueo del sitio: se detiene, registra la incidencia, conserva datos y no insiste", async () => {
    const t = await setup();
    await t.sync.run(t.supplier.id, { trigger: "manual" });
    t.fetcher.routes = { [CAT26]: () => new SupplierAccessError("blocked", "Acceso denegado (403)", CAT26, 403) };
    t.fetcher.requests = [];
    t.clock.advance(DAY);
    const { run } = await t.sync.run(t.supplier.id, { trigger: "cron" });
    expect(run.status).toBe("blocked");
    expect(run.incidents).toEqual([expect.objectContaining({ kind: "blocked", url: CAT26 })]);
    expect(t.fetcher.requests).toHaveLength(1);
    expect(await t.products.list()).toHaveLength(17);
    expect((await t.suppliers.get(t.supplier.id))!.lastSyncStatus).toBe("blocked");
  });

  it("reintenta fallos transitorios un número limitado de veces", async () => {
    let calls = 0;
    const routes = virutaliaRoutes({ failIds: { "3363": new SupplierAccessError("network", "reset") } });
    const url = "https://virutalia.com/articulo/columpio-kids-mathias/3363";
    const ok = virutaliaRoutes()[url];
    routes[url] = (u) => (++calls <= 2 ? new SupplierAccessError("network", "reset", u) : (ok as string));
    const t = await setup(routes);
    const { run } = await t.sync.run(t.supplier.id, { trigger: "manual" });
    expect(run.stats).toMatchObject({ retries: 2, created: 17, errors: 0 });

    const always = virutaliaRoutes({ failIds: { "3363": new SupplierAccessError("network", "reset") } });
    const t2 = await setup(always);
    const r2 = await t2.sync.run(t2.supplier.id, { trigger: "manual" });
    expect(r2.run.status).toBe("partial");
    expect(r2.run.stats).toMatchObject({ created: 16, errors: 1, retries: 2 });
  });

  it("procesa por lotes y se reanuda desde el cursor", async () => {
    const t = await setup();
    const first = await t.sync.run(t.supplier.id, { trigger: "cron", maxItems: 6 });
    expect(first.run.status).toBe("paused");
    expect(first.resumable).toBe(true);
    expect(first.run.finishedAt).toBeNull();
    const created1 = first.run.stats.created;
    expect(created1).toBeGreaterThan(0);
    expect((await t.suppliers.get(t.supplier.id))!.lastSyncAt).toBeNull(); // una ejecución a medias no cuenta como sincronizada

    let last = first;
    for (let i = 0; i < 10 && last.resumable; i++) last = await t.sync.run(t.supplier.id, { trigger: "cron", maxItems: 6 });
    expect(last.run.id).toBe(first.run.id); // misma ejecución reanudada
    expect(last.run.status).toBe("completed");
    expect(last.run.invocations).toBeGreaterThan(2);
    expect(await t.products.list()).toHaveLength(17);
    expect(t.fetcher.requests.filter((u) => u === CAT26)).toHaveLength(1); // el listado no se vuelve a pedir
  });

  it("presupuesto de tiempo: pausa cuando se agota", async () => {
    const t = await setup();
    // Cada lectura consume 1 s del reloj simulado.
    const orig = t.fetcher.get.bind(t.fetcher);
    t.fetcher.get = async (u) => (t.clock.advance(1000), orig(u));
    const { run, resumable } = await t.sync.run(t.supplier.id, { trigger: "cron", maxMs: 5000 });
    expect(run.status).toBe("paused");
    expect(resumable).toBe(true);
  });

  it("no permite dos sincronizaciones simultáneas del mismo proveedor", async () => {
    const t = await setup();
    expect(await t.lock.acquire(t.supplier.id, "otro", 60_000, t.clock.now())).toBe(true);
    await expect(t.sync.run(t.supplier.id, { trigger: "manual" })).rejects.toMatchObject({ code: "conflict" });
    // un bloqueo caducado se libera solo
    t.clock.advance(2 * 60_000);
    await expect(t.sync.run(t.supplier.id, { trigger: "manual", maxItems: 1 })).resolves.toBeTruthy();
  });

  it("frecuencia configurable: isDue y runDue", async () => {
    const t = await setup();
    expect(t.sync.isDue(t.supplier)).toBe(true); // diaria y nunca sincronizada
    const out = await t.sync.runDue({ maxMs: 40_000 });
    expect(out).toHaveLength(1);
    const fresh = (await t.suppliers.get(t.supplier.id))!;
    expect(t.sync.isDue(fresh)).toBe(false);
    t.clock.advance(25 * 3_600_000);
    expect(t.sync.isDue(fresh)).toBe(true);
    await t.admin.updateSupplier(t.supplier.id, { syncFrequency: "manual" }, "ana");
    expect(t.sync.isDue((await t.suppliers.get(t.supplier.id))!)).toBe(false);
  });

  it("URL fuera de los dominios autorizados: se rechaza antes de pedir nada", async () => {
    const t = await setup();
    await expect(t.sync.run(t.supplier.id, { trigger: "manual", onlyUrls: ["https://evil.example/catalogo"] })).rejects.toMatchObject({ code: "forbidden" });
    expect(t.fetcher.requests).toHaveLength(0);
    await expect(t.admin.updateSupplier(t.supplier.id, { addStartUrl: "https://169.254.169.254/" }, "ana")).rejects.toMatchObject({ code: "forbidden" });
  });
});
