import { existsSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MasterImportService } from "@/core/application/purchasing/master-import-service";
import { inspectWorkbook, parseWorkbook, type SheetData } from "@/core/application/purchasing/master-workbook";
import { readWorkbook } from "@/core/infrastructure/suppliers/tariff-file";
import { createPurchasingApp, FakeClock, FakeFetcher, virutaliaRoutes } from "./purchasing-helpers";

const MAT_HEADERS = ["Código", "Familia", "Producto", "Especificación", "Unidad", "Precio sin IVA", "Proveedor", "Estado precio", "Fecha referencia", "Enlace", "Notas"];
const CAP_HEADERS = ["ID captura (provisional)", "SKU proveedor", "Proveedor", "Familia", "Nombre comercial", "Material", "Perfil / acabado", "Espesor mm", "Ancho mm", "Largo mm", "Unidad", "Precio publicado EUR", "IVA publicado", "Coste neto EUR", "Condición / paquete", "Fuente producto", "Fecha consulta", "URL imagen", "Estado imagen", "Favorito", "Código WO", "Estado revisión"];

const workbook = (over: Partial<Record<"materials" | "captures" | "suppliers", unknown[][]>> = {}): SheetData[] => [
  {
    sheet: "Materiales",
    data: over.materials ?? [
      MAT_HEADERS,
      ["VLM-0001", "Tarimas", "Bornéo", "28×165 mm · Pino · lisa", "m²", 37.1074, "Vive la Madera", "Histórico 2025", "2025-08-31", "https://vivelamadera.es/", "FAVORITO WO · Tarimas | No consta longitud"],
      ["VLM-0002", "Tarimas", "Santorin", "28×145 mm · Pino", "m²", 35.4545, "Vive la Madera", "Histórico 2025", "2025-08-31", "https://vivelamadera.es/", ""],
      ["LM-0001", "Rastreles", "Rastrel pino 45x45", "45×45 mm", "ml", 1.9, "Leroy Merlin", "Web · revisar", "2026-11-20", "https://www.leroymerlin.es/rastrel", ""],
      ["VLM-0002", "Tarimas", "Duplicada en el archivo", "", "m²", 1, "Vive la Madera", "Histórico 2025", "2025-08-31", "https://vivelamadera.es/", ""],
      ["VLM-0003", "Tarimas", "Sin precio", "", "m²", null, "Vive la Madera", "Histórico 2025", "2025-08-31", "https://vivelamadera.es/", ""],
      ["VLM-0004", "Tarimas", "Precio malo", "", "m²", "consultar", "Vive la Madera", "Histórico 2025", "2025-08-31", "https://vivelamadera.es/", ""],
    ],
  },
  { sheet: "Cómo usar", data: [["CATÁLOGO DEL TALLER"], ["Una fila por producto y proveedor."]] },
  {
    sheet: "Capturas nuevas",
    data: over.captures ?? [
      CAP_HEADERS,
      ["GAB-166570", "166570", "Gabarró", "Tarimas", "Dasso Caramelo", "Bambú", "Liso", 20, 137, 1850, "ml", 12.26, "No confirmado", null, null, "https://www.gabarro.com/es/x", "2026-11-30", "https://img/x.jpg", "Permiso pendiente", "No", null, "Pendiente"],
    ],
  },
  {
    sheet: "Proveedores",
    data: over.suppliers ?? [
      ["Proveedor", "Fuente", "Estado", "Siguiente paso"],
      ["Vive la Madera", "https://vivelamadera.es/", "224 históricos; catálogo no accesible", "Recuperar tarifa"],
      ["Leroy Merlin", "https://www.leroymerlin.es/", "Página con bloqueo de acceso", "Solicitar tarifa"],
      ["Gabarró", "https://www.gabarro.com/es/suelos", "27 variantes capturadas", "Ampliar"],
    ],
  },
  { sheet: "Control", data: [["Campo", "Criterio"], ["Materiales", "234 originales"]] },
];

async function setup() {
  const app = createPurchasingApp(new FakeFetcher({}), new FakeClock());
  const master = new MasterImportService(app.suppliers, app.products, app.history, app.audit, app.clock, app.ids);
  return { ...app, master };
}

describe("inspección del Excel maestro", () => {
  it("reconoce el rol de cada hoja por sus cabeceras, y las columnas no reconocidas", () => {
    const ins = inspectWorkbook(workbook());
    expect(ins.map((i) => [i.sheet, i.role])).toEqual([["Materiales", "materials"], ["Cómo usar", "readme"], ["Capturas nuevas", "captures"], ["Proveedores", "suppliers"], ["Control", "control"]]);
    expect(ins[0]).toMatchObject({ headerRow: 1, rows: 6, unrecognized: [] });
    expect(ins[2].columns.find((c) => c.header === "Código WO")?.field).toBe("woCode");
  });

  it("encuentra la cabecera aunque la hoja empiece con filas de título", () => {
    const sheets: SheetData[] = [{ sheet: "01_MATERIALES", data: [["WOOD ORIGEN · CENTRAL"], ["Aviso"], [], MAT_HEADERS, ["X-1", "F", "Prod", "", "ud", 2, "Prov", "Web", "2026-01-01", "https://p.es/", ""]] }];
    const [i] = inspectWorkbook(sheets);
    expect(i).toMatchObject({ role: "materials", headerRow: 4, rows: 1 });
    expect(parseWorkbook(sheets).offers[0]).toMatchObject({ externalId: "X-1", unit: "unit", price: "2.00", row: 5 });
  });

  it("una hoja con otras columnas se marca como no reconocida y no se importa", () => {
    const [i] = inspectWorkbook([{ sheet: "Otra", data: [["a", "b", "c"], [1, 2, 3]] }]);
    expect(i.role).toBe("unknown");
  });
});

describe("importación del Excel maestro", () => {
  it("la vista previa NO escribe nada y describe lo que ocurriría", async () => {
    const t = await setup();
    const r = await t.master.run(workbook(), "WOOD_ORIGEN_Catalogo_Maestro.xlsx", { dryRun: true }, "ana");
    expect(r.expectedFile).toBe(true);
    expect(await t.suppliers.list()).toHaveLength(0);
    expect(await t.products.list()).toHaveLength(0);
    expect(r.offers).toMatchObject({ total: 5, new: 4, duplicatesInFile: 1, withoutPrice: 1, rejected: 1 });
    expect(r.rejected.map((x) => x.error)).toEqual(expect.arrayContaining([expect.stringContaining("Precio no válido: consultar"), expect.stringContaining("Código repetido")]));
    const byName = Object.fromEntries(r.suppliers.map((s) => [s.name, s]));
    expect(byName["Leroy Merlin"]).toMatchObject({ compatibility: "blocked", exists: false });
    expect(byName["Vive la Madera"].compatibility).toBe("blocked"); // el Excel dice «no accesible»
    expect(r.captures).toMatchObject({ total: 1, imported: 0 });
    expect(r.favorites).toEqual({ proposed: 1, activated: 0 });
    expect(r.offers.byPriceStatus).toEqual({ historic: 3, unverified: 1 });
  });

  it("avisa si el archivo no se llama como el vigente", async () => {
    const t = await setup();
    const r = await t.master.run(workbook(), "Wood_Origen_Central_Compras_V01.xlsx", { dryRun: true }, "ana");
    expect(r.expectedFile).toBe(false);
    expect(r.warnings.join(" ")).toContain("WOOD_ORIGEN_Catalogo_Maestro");
  });

  it("aplicar crea proveedores PAUSADOS y ofertas sin verificar; reimportar no duplica; el histórico conserva la fecha real", async () => {
    const t = await setup();
    await t.master.run(workbook(), "WOOD_ORIGEN_Catalogo_Maestro.xlsx", { dryRun: false }, "ana");
    const sup = await t.suppliers.list();
    expect(sup.map((s) => [s.slug, s.status, s.compatibility?.status])).toEqual(expect.arrayContaining([["vive-la-madera", "paused", "blocked"], ["leroy-merlin", "paused", "blocked"]]));
    expect(sup.find((s) => s.slug === "leroy-merlin")!.compatibility!.detail).toContain("anti-bot");
    expect(sup.filter((s) => s.slug !== "virutalia").every((s) => s.status === "paused")).toBe(true);

    const vlm = sup.find((s) => s.slug === "vive-la-madera")!;
    const offers = await t.products.list({ supplierId: vlm.id });
    expect(offers.map((o) => o.externalId).sort()).toEqual(["VLM-0001", "VLM-0002", "VLM-0003"]);
    const o1 = offers.find((o) => o.externalId === "VLM-0001")!;
    expect(o1).toMatchObject({ origin: "import", priceStatus: "historic", favorite: false, selectedForQuotes: false, canonicalMaterialId: null, identifiers: { catalogCode: "VLM-0001", fcReference: null, proposedWoSku: null } });
    expect(o1.data.pricing.supplierPublic).toMatchObject({ amount: "37.1074", currency: "EUR", taxIncluded: false, priceUnit: "m2" });
    expect(o1.data.pricing.professionalCost).toBeNull();
    expect(o1.data.specs.map((s) => s.label)).toEqual(expect.arrayContaining(["Código de catálogo", "Notas del catálogo maestro"]));
    expect(await t.history.listByProduct(o1.id)).toEqual([expect.objectContaining({ amount: "37.1074", observedAt: "2025-08-31T00:00:00.000Z", source: "import" })]);
    // no apta para presupuestar hasta confirmar vigencia
    const card = (await t.admin.listProducts({ q: "Bornéo" })).items[0];
    expect(card.readiness.issues).toEqual(["Tarifa histórica: confirmar vigencia"]);
    expect(card.priceStatus).toBe("historic");
    expect((await t.admin.listMaterials())).toHaveLength(0); // no se crean materiales propios solos

    const before = (await t.products.list()).length;
    const again = await t.master.run(workbook(), "WOOD_ORIGEN_Catalogo_Maestro.xlsx", { dryRun: false }, "ana");
    expect(again.offers).toMatchObject({ new: 0, updated: 0, unchanged: 3 + 1 });
    expect((await t.products.list()).length).toBe(before);
    expect((await t.suppliers.list()).filter((s) => s.slug !== "virutalia")).toHaveLength(2); // ensureRegistered añade el proveedor piloto

    // Un precio nuevo con otra fecha: se actualiza y se conservan AMBAS observaciones
    const changed = workbook({
      materials: [MAT_HEADERS, ["VLM-0001", "Tarimas", "Bornéo", "28×165 mm · Pino · lisa", "m²", 39.5, "Vive la Madera", "Histórico 2025", "2026-01-15", "https://vivelamadera.es/", "FAVORITO WO · Tarimas | No consta longitud"]],
    });
    const r3 = await t.master.run(changed, "WOOD_ORIGEN_Catalogo_Maestro.xlsx", { dryRun: false }, "ana");
    expect(r3.offers).toMatchObject({ updated: 1, priceChanges: 1 });
    const h = await t.history.listByProduct(o1.id);
    expect(h.map((x) => [x.observedAt.slice(0, 10), x.previousAmount, x.amount])).toEqual([["2025-08-31", null, "37.1074"], ["2026-01-15", "37.1074", "39.50"]]);
  });

  it("«Capturas nuevas» solo se importan si se pide, como ofertas SIN verificar, sin fotos y sin activar favoritos", async () => {
    const t = await setup();
    await t.master.run(workbook(), "x.xlsx", { dryRun: false }, "ana");
    expect((await t.admin.listProducts({ q: "Dasso" })).total).toBe(0);
    const r = await t.master.run(workbook(), "x.xlsx", { dryRun: false, includeCaptures: true }, "ana");
    expect(r.captures.imported).toBe(1);
    const gab = (await t.suppliers.getBySlug("gabarro"))!;
    expect(gab.compatibility?.status).toBe("unknown");
    const [cap] = await t.products.list({ supplierId: gab.id });
    expect(cap).toMatchObject({ externalId: "GAB-166570", priceStatus: "unverified", favorite: false });
    expect(cap.data.originalReference).toBe("166570");
    expect(cap.data.images).toEqual([]); // fotos de origen: permiso pendiente
    expect(cap.data.pricing.supplierPublic).toMatchObject({ amount: "12.26", taxIncluded: null, priceUnit: "ml" });
    expect(cap.data.dimensions).toMatchObject({ label: "20×137×1850 mm", unit: "mm" });
  });

  it("una referencia FC y un SKU WO que vengan en el Excel se conservan como identificadores independientes (sin aprobarse)", async () => {
    const t = await setup();
    const sheets = workbook({ materials: [[...MAT_HEADERS, "Referencia FC", "Código WO"], ["VLM-0010", "Tarimas", "Ipé", "", "m²", 50, "Vive la Madera", "Histórico 2025", "2025-08-31", "https://vivelamadera.es/", "", "FC-0123", "WO-TAR-0007"]] });
    await t.master.run(sheets, "x.xlsx", { dryRun: false }, "ana");
    const vlm = (await t.suppliers.getBySlug("vive-la-madera"))!;
    const [o] = await t.products.list({ supplierId: vlm.id });
    expect(o.identifiers).toMatchObject({ catalogCode: "VLM-0010", fcReference: "FC-0123", proposedWoSku: "WO-TAR-0007" });
    expect(await t.materials.list()).toHaveLength(0); // ni material, ni SKU asignado
  });

  it("una tarifa histórica nunca pisa un precio leído ahora de la web, y una referencia de proveedor repetida se marca como posible duplicado", async () => {
    const fetcher = new FakeFetcher(virutaliaRoutes());
    const app = createPurchasingApp(fetcher, new FakeClock());
    await app.admin.ensureRegistered();
    const vt = (await app.suppliers.getBySlug("virutalia"))!;
    await app.sync.run(vt.id, { trigger: "manual" });
    const master = new MasterImportService(app.suppliers, app.products, app.history, app.audit, app.clock, app.ids);
    const sheets = workbook({
      materials: [
        MAT_HEADERS,
        ["3363", "Juegos", "Columpio KIDS MATHIAS", "", "ud", 100, "Virutalia", "Histórico 2025", "2025-01-01", "https://virutalia.com/", ""],
      ],
      suppliers: [["Proveedor", "Fuente", "Estado", "Siguiente paso"], ["Virutalia", "https://virutalia.com/", "web", ""]],
      captures: [CAP_HEADERS, ["V-1", "103645", "Virutalia", "Juegos", "Columpio duplicado", "", "", null, null, null, "ud", 99, "Incluido", null, null, "https://virutalia.com/x", "2026-11-30", null, null, "No", null, "Pendiente"]],
    });
    const r = await master.run(sheets, "x.xlsx", { dryRun: false, includeCaptures: true }, "ana");
    expect(r.offers.enriched).toBe(1);
    expect(r.offers.possibleDuplicates).toBe(1);
    expect(r.possibleDuplicates[0]).toMatchObject({ externalId: "V-1", sameAs: "3363", reference: "103645" });
    const p = (await app.products.getByExternal(vt.id, "3363"))!;
    expect(p.data.pricing.supplierPublic.amount).toBe("226.40");
    expect(p).toMatchObject({ priceStatus: "live", origin: "web" });
    expect(await app.products.getByExternal(vt.id, "V-1")).toBeNull();
  });

  it("rechaza proveedores sin URL de fuente válida", async () => {
    const t = await setup();
    const r = await t.master.run(workbook({ materials: [MAT_HEADERS, ["Z-1", "F", "P", "", "ud", 1, "Sin Web", "Web", "2026-01-01", "", ""]], suppliers: [["Proveedor", "Fuente", "Estado", "Siguiente paso"]] }), "x.xlsx", { dryRun: true }, "ana");
    expect(r.offers.rejected).toBe(1);
    expect(r.rejected[0].error).toContain("sin una URL de fuente válida");
  });
});

const CAT_HEADERS = ["Imagen", "Categoría", "Material", "Medidas", "Variante", "Unidad", "Coste sin IVA", "Proveedor de referencia", "Código interno", "Ref. proveedor", "Favorito", "Estado precio", "Fecha referencia", "Ref. web", "Vínculo dossier", "Página dossier", "Código WO solicitado", "Subcategoría origen", "Enlace", "Nombre original", "Estado precio original", "Notas de origen"];
const OFE_HEADERS = ["Código interno", "Material", "Proveedor", "Ref. proveedor", "Medidas / variante", "Unidad", "Coste neto unidad", "Estado oferta", "Equivalencia", "Fecha consulta", "Enlace", "Observaciones", "PVP IVA incl.", "Disponibilidad"];
const catRow = (o: Record<string, unknown>) => CAT_HEADERS.map((h) => o[h] ?? null);

const catalogBook = (): SheetData[] => [
  { sheet: "Materiales", data: [MAT_HEADERS, ["CN-0001", "Adhesivos", "Sellador | FC-CN-ADHESIVO", "300 ml", "ud", 6.28, "Obramat", "Web", "2026-12-02", "https://www.obramat.es/productos/sellador-10977330.html", "nota"]] },
  {
    sheet: "Catálogo",
    data: [
      CAT_HEADERS,
      catRow({ Categoría: "Adhesivos y selladores", Material: "Sellador adhesivo de poliuretano", Medidas: "300 ml", Unidad: "ud", "Coste sin IVA": 6.28, "Proveedor de referencia": "Obramat", "Código interno": "CN-0001", "Ref. proveedor": "10977330", Favorito: "Sí", "Estado precio": "Web · comprobar", "Fecha referencia": "2026-12-02", "Ref. web": "FC-CN-ADHESIVO", "Vínculo dossier": "Relación propuesta", "Página dossier": 144, Enlace: "https://www.obramat.es/productos/sellador-10977330.html", "Nombre original": "Sellador adhesivo de poliuretano · 300 ml | FC-CN-ADHESIVO", "Estado precio original": "Web indexada", "Notas de origen": "nota" }),
      catRow({ Categoría: "Aislamientos", Material: "Panel", Unidad: "Pendiente", "Proveedor de referencia": "Obramat", "Código interno": "OB-9", "Estado precio": "Consultar precio", Enlace: "https://www.obramat.es/productos/panel-9.html", "Nombre original": "Panel aislante" }),
    ],
  },
  {
    sheet: "Ofertas",
    data: [
      OFE_HEADERS,
      ["CN-0001", "Sellador", "Obramat", "10977330", "300 ml", "ud", 6.28, "Base · consultar", "Original", "2026-12-02", "https://www.obramat.es/x", null, null, "Por confirmar"],
      ["CN-0001", "Sellador", "Brico Depôt", "7612894137729", "Sikaflex gris", "ud", 5.7438, "Alternativa · consultar", "Propuesta", "2026-12-02", "https://www.bricodepot.es/sikaflex-11-fc-gris-300-ml-7612894137729", "EAN", 6.95, "Por confirmar"],
      ["COMPARADOR · Introduce cantidad, pedido mínimo y transporte confirmados", ...Array(13).fill(null)],
    ],
  },
];

describe("hojas Catálogo y Ofertas del Excel maestro vigente", () => {
  it("reconoce los roles, no cuenta dos veces Materiales y Catálogo, fusiona Ofertas repetidas e ignora las notas", () => {
    expect(inspectWorkbook(catalogBook()).map((i) => [i.sheet, i.role])).toEqual([["Materiales", "materials"], ["Catálogo", "catalog"], ["Ofertas", "alternatives"]]);
    const p = parseWorkbook(catalogBook());
    expect(p).toMatchObject({ coveredByCatalog: 1, mergedAlternatives: 1, ignoredNotes: 1, issues: [] });
    expect(p.offers.map((o) => [o.source, o.externalId])).toEqual([["catalog", "CN-0001"], ["catalog", "OB-9"], ["alternatives", "CN-0001/7612894137729"]]);
    const [cn, ob9, brico] = p.offers;
    expect(cn).toMatchObject({ name: "Sellador adhesivo de poliuretano · 300 ml", fcReference: "FC-CN-ADHESIVO", dossierLink: "Relación propuesta", dossierPage: "144", supplierSku: "10977330", equivalence: "Original", groupCode: "CN-0001", proposedFavorite: true, price: "6.28", taxIncluded: false, unit: "unit" });
    expect(ob9).toMatchObject({ unit: null, price: null, taxIncluded: null }); // «Pendiente» no es una unidad
    expect(brico).toMatchObject({ price: "6.95", taxIncluded: true, groupCode: "CN-0001", equivalence: "Propuesta", priceStatus: "unverified" });
  });

  it("importa proveedores nuevos en pausa con sus alternativas, sin materiales ni favoritos", async () => {
    const t = await setup();
    const r = await t.master.run(catalogBook(), "WOOD_ORIGEN_Catalogo_Maestro.xlsm", { dryRun: false }, "ana");
    expect(r.expectedFile).toBe(true);
    expect(r.offers).toMatchObject({ total: 3, new: 3, enriched: 0, coveredByCatalog: 1, mergedAlternatives: 1 });
    const slugs = (await t.suppliers.list()).map((s) => [s.slug, s.status]);
    expect(slugs).toEqual(expect.arrayContaining([["obramat", "paused"], ["brico-depot", "paused"]]));
    const ob = (await t.suppliers.getBySlug("obramat"))!;
    const cn = (await t.products.getByExternal(ob.id, "CN-0001"))!;
    expect(cn.identifiers).toMatchObject({ catalogCode: "CN-0001", fcReference: "FC-CN-ADHESIVO", master: { dossierLink: "Relación propuesta", dossierPage: "144", groupCode: "CN-0001", proposedFavorite: true, amount: "6.28", unit: "unit" } });
    expect(cn).toMatchObject({ favorite: false, selectedForQuotes: false, priceStatus: "unverified" });
    expect((await t.materials.list())).toHaveLength(0);
    const again = await t.master.run(catalogBook(), "WOOD_ORIGEN_Catalogo_Maestro.xlsm", { dryRun: false }, "ana");
    expect(again.offers).toMatchObject({ new: 0, updated: 0, enriched: 0, unchanged: 3 });
  });
});

describe("el Excel enriquece los productos que ya extrajo el scraper", () => {
  async function scraped() {
    const app = createPurchasingApp(new FakeFetcher(virutaliaRoutes()), new FakeClock());
    await app.admin.ensureRegistered();
    const vt = (await app.suppliers.getBySlug("virutalia"))!;
    await app.sync.run(vt.id, { trigger: "manual" });
    const master = new MasterImportService(app.suppliers, app.products, app.history, app.audit, app.clock, app.ids);
    return { app, vt, master };
  }
  const book = (supplier: string, rows: Record<string, unknown>[]): SheetData[] => [{ sheet: "Catálogo", data: [CAT_HEADERS, ...rows.map((r) => catRow({ Unidad: "ud", "Proveedor de referencia": supplier, "Categoría": "Juegos", Material: "Columpio", ...r }))] }];

  it("añade FC, código y tarifa de referencia por referencia de proveedor SIN tocar el precio publicado ni duplicar", async () => {
    const { app, vt, master } = await scraped();
    const before = await app.products.list({ supplierId: vt.id });
    const live = before.find((p) => p.externalId === "3363")!;
    expect(live.data.originalReference).toBe("103645");
    const sheets = book("Virutalia", [{ "Código interno": "VIR-0001", "Ref. proveedor": "103645", "Coste sin IVA": 187.11, "Ref. web": "FC-JI-COLUMPIO", "Estado precio": "Web · comprobar", "Fecha referencia": "2026-12-02", Enlace: "https://virutalia.com/", "Nombre original": "Columpio KIDS MATHIAS" }]);

    const preview = await master.run(sheets, "WOOD_ORIGEN_Catalogo_Maestro.xlsm", { dryRun: true }, "ana");
    expect(preview.suppliers[0]).toMatchObject({ exists: true, matchedBy: "slug", existingOffers: before.length, enriched: 1 });
    expect(preview.offers).toMatchObject({ new: 0, enriched: 1 });
    expect(preview.changes[0]).toMatchObject({ kind: "enriched", linkedTo: { externalId: "3363", by: "referencia" } });
    expect((await app.products.getByExternal(vt.id, "3363"))!.identifiers.fcReference).toBeNull(); // la vista previa no escribe

    const applied = await master.run(sheets, "WOOD_ORIGEN_Catalogo_Maestro.xlsm", { dryRun: false }, "ana");
    expect(applied.offers).toMatchObject({ new: 0, enriched: 1 });
    const after = await app.products.list({ supplierId: vt.id });
    expect(after).toHaveLength(before.length); // no se crea ningún duplicado
    const p = (await app.products.getByExternal(vt.id, "3363"))!;
    expect(p.data.pricing.supplierPublic.amount).toBe("226.40"); // precio publicado intacto
    expect(p).toMatchObject({ origin: "web", priceStatus: "live", contentHash: live.contentHash });
    expect(p.identifiers).toMatchObject({ catalogCode: "VIR-0001", fcReference: "FC-JI-COLUMPIO", master: { amount: "187.11", taxIncluded: false, priceState: "Web · comprobar" } });
    expect(await app.history.listByProduct(p.id)).toHaveLength((await app.history.listByProduct(live.id)).length); // sin historial falso

    expect((await master.run(sheets, "x.xlsm", { dryRun: false }, "ana")).offers).toMatchObject({ enriched: 0, unchanged: 1 }); // idempotente

    await app.sync.run(vt.id, { trigger: "manual" }); // una nueva lectura del scraper no pierde lo aportado por el Excel
    expect((await app.products.getByExternal(vt.id, "3363"))!.identifiers).toMatchObject({ catalogCode: "VIR-0001", fcReference: "FC-JI-COLUMPIO" });
    expect(await app.products.list({ supplierId: vt.id })).toHaveLength(before.length);
  });

  it("también empareja por enlace de producto, y una portada nunca se usa para emparejar", async () => {
    const { app, vt, master } = await scraped();
    const [, second] = await app.products.list({ supplierId: vt.id });
    const sheets = book("Virutalia", [
      { "Código interno": "VIR-0002", "Ref. proveedor": "NO-EXISTE", "Coste sin IVA": 10, Enlace: second.data.url },
      { "Código interno": "VIR-0003", "Ref. proveedor": "OTRA", "Coste sin IVA": 11, Enlace: "https://virutalia.com/" },
    ]);
    const r = await master.run(sheets, "x.xlsm", { dryRun: false }, "ana");
    expect(r.offers).toMatchObject({ enriched: 1, new: 1 });
    expect(r.changes.find((c) => c.kind === "enriched")?.linkedTo).toEqual({ externalId: second.externalId, by: "enlace" });
    expect((await app.products.getByExternal(vt.id, second.externalId))!.identifiers.catalogCode).toBe("VIR-0002");
    expect((await app.products.getByExternal(vt.id, "VIR-0003"))).toMatchObject({ origin: "import", priceStatus: "unverified" });
  });

  it("un proveedor del Excel con otro nombre se asigna a mano a uno existente", async () => {
    const { app, vt, master } = await scraped();
    const sheets = book("Virutalia Pro", [{ "Código interno": "VP-1", "Ref. proveedor": "103645", "Coste sin IVA": 150, Enlace: "https://virutalia.com/" }]);
    const auto = await master.run(sheets, "x.xlsm", { dryRun: true }, "ana");
    expect(auto.suppliers[0]).toMatchObject({ exists: false, matchedBy: "new" });
    expect(auto.existingSuppliers.map((s) => s.id)).toContain(vt.id);
    const manual = await master.run(sheets, "x.xlsm", { dryRun: false, supplierMap: { "virutalia-pro": vt.id } }, "ana");
    expect(manual.suppliers[0]).toMatchObject({ exists: true, matchedBy: "manual", supplierId: vt.id, enriched: 1 });
    expect((await app.suppliers.list()).some((s) => s.slug === "virutalia-pro")).toBe(false);
  });
});

const MASTER_CANDIDATES = [process.env.WO_MASTER_XLSM, path.join(__dirname, "..", "docs", "referencias", "WOOD_ORIGEN_Catalogo_Maestro.xlsm"), path.join(os.homedir(), "OneDrive", "Escritorio", "WOOD_ORIGEN_Catalogo_Maestro.xlsm")].filter((p): p is string => Boolean(p));
const MASTER_XLSM = MASTER_CANDIDATES.find((p) => existsSync(p));
describe.skipIf(!MASTER_XLSM)("WOOD_ORIGEN_Catalogo_Maestro.xlsm real (privado)", () => {
  it("se inspecciona, se previsualiza sin escribir y se importa sin duplicados ni precios para presupuestar", async () => {
    const buf = readFileSync(MASTER_XLSM!);
    const sheets = await readWorkbook("WOOD_ORIGEN_Catalogo_Maestro.xlsm", buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
    expect(inspectWorkbook(sheets).map((i) => [i.sheet, i.role])).toEqual([["Materiales", "materials"], ["Catálogo", "catalog"], ["Ofertas", "alternatives"]]);
    const t = await setup();
    const preview = await t.master.run(sheets, "WOOD_ORIGEN_Catalogo_Maestro.xlsm", { dryRun: true }, "ana");
    expect(preview.expectedFile).toBe(true);
    expect(preview.offers).toMatchObject({ coveredByCatalog: 268, rejected: 0, duplicatesInFile: 0 });
    expect(preview.offers.total).toBeGreaterThanOrEqual(278);
    expect(await t.products.list()).toHaveLength(0);

    const applied = await t.master.run(sheets, "WOOD_ORIGEN_Catalogo_Maestro.xlsm", { dryRun: false }, "ana");
    const all = await t.products.list();
    expect(all).toHaveLength(applied.offers.new);
    expect(new Set(all.map((p) => `${p.supplierId}::${p.externalId}`)).size).toBe(all.length);
    expect(all.filter((p) => p.identifiers.fcReference).length).toBeGreaterThanOrEqual(56);
    expect(all.every((p) => p.origin === "import" && !p.favorite && !p.selectedForQuotes && p.priceStatus !== "live")).toBe(true);
    expect(all.filter((p) => p.data.commercialUnit === "pendiente")).toHaveLength(0);
    expect((await t.admin.listMaterials())).toHaveLength(0);
    const again = await t.master.run(sheets, "WOOD_ORIGEN_Catalogo_Maestro.xlsm", { dryRun: false }, "ana");
    expect(again.offers).toMatchObject({ new: 0, updated: 0, enriched: 0 });
    expect(await t.products.list()).toHaveLength(all.length);
  });
});

const REAL = path.join(__dirname, "..", "docs", "referencias", "Wood_Origen_Central_Compras_V01.xlsx");
describe.skipIf(!existsSync(REAL))("Excel real (docs/referencias, privado)", () => {
  it("se inspecciona y se previsualiza: 234 materiales sin duplicados, 31 capturas pendientes", async () => {
    const buf = readFileSync(REAL);
    const sheets = await readWorkbook("Wood_Origen_Central_Compras_V01.xlsx", buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
    const roles = Object.fromEntries(inspectWorkbook(sheets).map((i) => [i.sheet, i.role]));
    expect(roles).toMatchObject({ Materiales: "materials", "Capturas nuevas": "captures", Proveedores: "suppliers", Control: "control" });
    const t = await setup();
    const r = await t.master.run(sheets, "Wood_Origen_Central_Compras_V01.xlsx", { dryRun: true }, "ana");
    expect(r.offers).toMatchObject({ total: 234, duplicatesInFile: 0, rejected: 0 });
    expect(r.captures.total).toBe(31);
    expect(r.expectedFile).toBe(false);
    expect(r.suppliers.map((s) => s.name)).toEqual(expect.arrayContaining(["Vive la Madera", "Leroy Merlin"]));
    expect(await t.products.list()).toHaveLength(0);
  });
});
