import { describe, expect, it } from "vitest";
import { normalizedProductSchema } from "@/core/domain/purchasing/normalized-product";
import { createPurchasingApp, FakeClock, FakeFetcher, virutaliaRoutes } from "./purchasing-helpers";

async function setup() {
  const fetcher = new FakeFetcher(virutaliaRoutes());
  const app = createPurchasingApp(fetcher, new FakeClock());
  await app.admin.ensureRegistered();
  const supplier = (await app.suppliers.getBySlug("virutalia"))!;
  await app.sync.run(supplier.id, { trigger: "manual" });
  return { ...app, supplier };
}

describe("catálogo del Admin: filtros, orden, agrupación", () => {
  it("ordena por precio (sin precio al final), nombre y recientes", async () => {
    const t = await setup();
    const asc = await t.admin.listProducts({ sort: "price", dir: "asc", pageSize: 200 });
    const prices = asc.items.map((i) => Number(i.price));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(asc.items[0].name).toContain("Mesa y Banco"); // 110.92 €
    const desc = await t.admin.listProducts({ sort: "price", dir: "desc" });
    expect(desc.items[0].price).toBe("1825.62");
    const names = (await t.admin.listProducts({ sort: "name", dir: "asc" })).items.map((i) => i.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "es", { numeric: true })));
  });

  it("busca sin acentos ni mayúsculas, en nombre y referencia", async () => {
    const t = await setup();
    expect((await t.admin.listProducts({ q: "TOBOGAN kids" })).total).toBe(3);
    expect((await t.admin.listProducts({ q: "103645" })).items.map((i) => i.externalId)).toEqual(["3363"]);
    expect((await t.admin.listProducts({ q: "zzz" })).total).toBe(0);
  });

  it("filtra por precio, favoritos, vínculo y estado; las facetas reflejan los filtros", async () => {
    const t = await setup();
    const mid = await t.admin.listProducts({ priceMin: 400, priceMax: 600 });
    expect(mid.items.every((i) => Number(i.price) >= 400 && Number(i.price) <= 600)).toBe(true);
    expect(mid.total).toBeGreaterThan(0);
    const [first] = (await t.admin.listProducts({ q: "MATHIAS" })).items;
    await t.admin.updateProduct(first.id, { favorite: true }, "ana");
    expect((await t.admin.listProducts({ favorite: true })).items.map((i) => i.id)).toEqual([first.id]);
    expect((await t.admin.listProducts({ link: "unlinked" })).total).toBe(17);
    const page = await t.admin.listProducts({});
    expect(page.facets.categories).toEqual([{ value: "Parques de Madera Infantiles", count: 17 }]);
    expect(page.facets.suppliers[0]).toMatchObject({ name: "Virutalia", count: 17 });
    expect(page.priceRange).toEqual({ min: 110.92, max: 1825.62 });
  });

  it("agrupa por especie/categoría/proveedor con recuento", async () => {
    const t = await setup();
    const g = await t.admin.listProducts({ group: "supplier", pageSize: 5 });
    expect(g.groups).toEqual([{ value: "Virutalia", count: 17 }]);
    expect(g.items[0].group).toBe("Virutalia");
    expect(g.items).toHaveLength(5);
    expect((await t.admin.listProducts({ group: "availability" })).groups.length).toBeGreaterThan(0);
  });

  it("pagina", async () => {
    const t = await setup();
    const p2 = await t.admin.listProducts({ pageSize: 10, page: 2 });
    expect(p2.items).toHaveLength(7);
    expect(p2.total).toBe(17);
  });
});

describe("materiales canónicos, comparación y aprobaciones", () => {
  it("vincula ofertas de distintos proveedores, compara solo lo comparable y no asigna SKU solo", async () => {
    const t = await setup();
    // Segundo proveedor: se añade por URL (adaptador genérico) y se importa su tarifa.
    const other = await t.admin.addSupplier({ url: "https://www.otramadera.es/tarimas", name: "Otra Madera", confirmAuthorized: true }, "ana");
    expect(other).toMatchObject({ adapterKey: "generic", allowedHosts: ["otramadera.es", "www.otramadera.es"], syncFrequency: "manual" });
    const rep = await t.admin.importTariff(other.id, [{ referencia: "OM-1", nombre: "Columpio doble madera", pvp: "199,90", unidad: "unit", "iva incluido": "si" }, { referencia: "OM-2", nombre: "Otro", pvp: "10", unidad: "m2", "iva incluido": "si" }], { fileName: "t.csv", dryRun: false }, "ana");
    expect(rep).toMatchObject({ created: 2, rejected: [] });

    const mathias = (await t.admin.listProducts({ q: "MATHIAS" })).items[0];
    const material = await t.admin.createMaterial({ name: "Columpio infantil 1 plaza", fromProductId: mathias.id }, "ana");
    expect(material.woSku).toBeNull();
    expect(material.fcReference).toBeNull();
    const om1 = (await t.admin.listProducts({ q: "OM-1" })).items[0];
    await t.admin.linkProduct(om1.id, material.id, "ana");
    const om2 = (await t.admin.listProducts({ q: "OM-2" })).items[0];
    await t.admin.linkProduct(om2.id, material.id, "ana");

    const cmp = await t.admin.compareOffers(material.id);
    const unitGroup = cmp.groups.find((g) => g.priceUnit === null && g.taxIncluded === true)!;
    expect(unitGroup.offers).toHaveLength(1); // Virutalia no publica unidad: no se mezcla con "unit"
    const unit = cmp.groups.find((g) => g.priceUnit === "unit")!;
    expect(unit.offers[0].name).toBe("Columpio doble madera");
    expect(cmp.groups.find((g) => g.priceUnit === "m2")).toBeTruthy();
    expect((await t.admin.listProducts({ canonicalMaterialId: material.id })).total).toBe(3);

    // SKU: solo con aprobación explícita, único y con formato.
    await expect(t.admin.approveSku(material.id, { woSku: "x" }, "ana")).rejects.toMatchObject({ code: "validation_error" });
    const approved = await t.admin.approveSku(material.id, { woSku: "wo-col-001", fcReference: "FC-77" }, "ana");
    expect(approved).toMatchObject({ woSku: "WO-COL-001", fcReference: "FC-77", skuApprovedBy: "ana" });
    const m2 = await t.admin.createMaterial({ name: "Otro" }, "ana");
    await expect(t.admin.approveSku(m2.id, { woSku: "WO-COL-001" }, "ana")).rejects.toMatchObject({ code: "conflict" });
  });

  it("aprobar para la web exige vínculo; el export separa los tres precios y expone SKU solo si está aprobado", async () => {
    const t = await setup();
    const p = (await t.admin.listProducts({ q: "MATHIAS" })).items[0];
    await expect(t.admin.updateProduct(p.id, { approvedForWeb: true }, "ana")).rejects.toMatchObject({ code: "validation_error" });
    const m = await t.admin.createMaterial({ name: "Columpio", fromProductId: p.id }, "ana");
    await t.admin.updateMaterial(m.id, { salePrice: "399,00" }, "ana");
    await t.admin.setProfessionalCost(p.id, { amount: "170", currency: "EUR" }, "ana");
    await t.admin.updateProduct(p.id, { approvedForWeb: true }, "ana");

    let out = (await t.admin.exportJson({})) as { schemaVersion: string; count: number; products: { externalId: string; pricing: any; commercial: any }[] };
    expect(out.schemaVersion).toBe("1.0");
    expect(out.count).toBe(17);
    out.products.forEach((x) => expect(normalizedProductSchema.safeParse(x).success).toBe(true));
    let ex = out.products.find((x) => x.externalId === "3363")!;
    expect(ex.pricing.supplierPublic.amount).toBe("226.40");
    expect(ex.pricing.professionalCost).toMatchObject({ amount: "170.00", confirmedBy: "ana" });
    expect(ex.pricing.woodOrigenSale.amount).toBe("399.00");
    expect(ex.commercial).toEqual({ fcReference: null, woSku: null }); // aún sin aprobar SKU

    await t.admin.approveSku(m.id, { woSku: "WO-COL-9" }, "ana");
    out = (await t.admin.exportJson({ favorite: false })) as typeof out;
    ex = out.products.find((x) => x.externalId === "3363")!;
    expect(ex.commercial.woSku).toBe("WO-COL-9");

    // Desvincular retira la aprobación web.
    await t.admin.linkProduct(p.id, null, "ana");
    expect((await t.products.get(p.id))!.approvedForWeb).toBe(false);
  });
});

describe("proveedores nuevos por URL", () => {
  it("exige confirmación, solo https y rechaza direcciones internas", async () => {
    const t = await setup();
    await expect(t.admin.addSupplier({ url: "https://tienda.es/", confirmAuthorized: false }, "ana")).rejects.toMatchObject({ code: "validation_error" });
    await expect(t.admin.addSupplier({ url: "http://tienda.es/", confirmAuthorized: true }, "ana")).rejects.toMatchObject({ code: "validation_error" });
    await expect(t.admin.addSupplier({ url: "https://localhost/", confirmAuthorized: true }, "ana")).rejects.toMatchObject({ code: "forbidden" });
    await expect(t.admin.addSupplier({ url: "https://192.168.0.4/", confirmAuthorized: true }, "ana")).rejects.toMatchObject({ code: "forbidden" });
    const s = await t.admin.addSupplier({ url: "https://tienda.es/catalogo", confirmAuthorized: true }, "ana");
    expect(s.startUrls).toEqual(["https://tienda.es/catalogo"]);
    await expect(t.admin.addSupplier({ url: "https://www.tienda.es/otra", confirmAuthorized: true }, "ana")).rejects.toMatchObject({ code: "conflict" });
  });
});

describe("importación de tarifa", () => {
  it("dry-run no escribe; la importación real actualiza sin duplicar y registra historial", async () => {
    const t = await setup();
    const rows = [
      { referencia: "3363", nombre: "Columpio KIDS MATHIAS", pvp: "230,00", coste: "150,00" },
      { referencia: "NUEVO-1", nombre: "Producto nuevo", pvp: "12,50" },
      { nombre: "sin referencia" },
    ];
    const dry = await t.admin.importTariff(t.supplier.id, rows, { fileName: "t.xlsx", dryRun: true }, "ana");
    expect(dry).toMatchObject({ dryRun: true, created: 1, updated: 1, costsSet: 1 });
    expect(dry.rejected).toEqual([{ row: 4, error: expect.stringContaining("referencia") }]);
    expect(await t.products.list()).toHaveLength(17);

    const real = await t.admin.importTariff(t.supplier.id, rows, { fileName: "t.xlsx", dryRun: false }, "ana");
    expect(real).toMatchObject({ created: 1, costsSet: 1 });
    expect(await t.products.list()).toHaveLength(18);
    const p = (await t.products.getByExternal(t.supplier.id, "3363"))!;
    expect(p.professionalCost).toMatchObject({ amount: "150.00" });
    expect((await t.history.listByProduct(p.id)).map((h) => h.amount)).toEqual(["226.40", "230.00"]);

    // Fila solo con coste: no borra el precio público existente.
    await t.admin.importTariff(t.supplier.id, [{ referencia: "3363", nombre: "x", coste: "140" }], { fileName: "c.csv", dryRun: false }, "ana");
    const after = (await t.products.get(p.id))!;
    expect(after.data.pricing.supplierPublic.amount).toBe("230.00");
    expect(after.professionalCost!.amount).toBe("140.00");
  });
});
