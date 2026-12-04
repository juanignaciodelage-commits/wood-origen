import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MaterialBridgeService } from "@/core/application/purchasing/material-bridge-service";
import { BackofficeService } from "@/core/application/backoffice/backoffice-service";
import { toCentsRounded } from "@/core/domain/purchasing/money";
import { offerReadiness } from "@/core/domain/purchasing/readiness";
import {
  JsonCustomerRepository,
  JsonEstimateLineItemRepository,
  JsonEstimateRepository,
  JsonExpenseRepository,
  JsonInvoiceLineItemRepository,
  JsonInvoiceRepository,
  JsonPaymentRepository,
  JsonProjectRepository,
} from "@/core/infrastructure/persistence/backoffice-json-repositories";
import { randomIds, systemClock } from "@/core/infrastructure/container";
import { createTestApp } from "./helpers";
import { createPurchasingApp, FakeClock, FakeFetcher, virutaliaRoutes } from "./purchasing-helpers";

const FORBIDDEN = ["purchaseCost", "marginPct", "supplier", "privateNotes", "internalCode", "internalReviewStatus", "selectedForWeb", "Virutalia", "103645", "virutalia.com", "170.00"];

async function setup() {
  const fetcher = new FakeFetcher(virutaliaRoutes());
  const app = createPurchasingApp(fetcher, new FakeClock());
  await app.admin.ensureRegistered();
  const supplier = (await app.suppliers.getBySlug("virutalia"))!;
  await app.sync.run(supplier.id, { trigger: "manual" });
  const offer = (await app.products.getByExternal(supplier.id, "3363"))!;

  const web = await createTestApp(); // gestor de contenido real (JSON temporal)
  const dir = mkdtempSync(path.join(tmpdir(), "wo-backoffice-"));
  const estimates = new JsonEstimateRepository(dir);
  const backoffice = new BackofficeService(
    new JsonCustomerRepository(dir),
    new JsonProjectRepository(dir),
    new JsonInvoiceRepository(dir),
    new JsonInvoiceLineItemRepository(dir),
    new JsonExpenseRepository(dir),
    estimates,
    new JsonEstimateLineItemRepository(dir),
    new JsonPaymentRepository(dir),
    web.admin["audit" as never] ?? { append: async () => undefined, recent: async () => [] },
    systemClock,
    randomIds,
  );
  let uploads = 0;
  const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]);
  const images = {
    fetcherFor: () => ({ getImage: async (url: string) => ({ url, contentType: "image/png", bytes: PNG }) }),
    media: { upload: async () => ({ id: `med_test${++uploads}` }) },
  };
  const bridge = new MaterialBridgeService(app.materials, app.products, app.suppliers, web.admin, backoffice, { append: async () => undefined, recent: async () => [] }, app.clock, images);
  return { ...app, fetcher, supplier, offer, web, backoffice, bridge, estimates };
}

describe("preparación para presupuestar (unidad / IVA / vigencia sin confirmar)", () => {
  it("una oferta de Virutalia queda identificada: precio con IVA conocido pero UNIDAD sin confirmar → no apta", async () => {
    const t = await setup();
    const r = offerReadiness(t.offer);
    expect(r.ready).toBe(false);
    expect(r.issues).toEqual(["Unidad sin confirmar"]);
    const card = (await t.admin.listProducts({ q: "MATHIAS" })).items[0];
    expect(card.readiness.ready).toBe(false);
    expect((await t.admin.listProducts({ readiness: "unconfirmed" })).total).toBe(17);
    expect((await t.admin.listProducts({ readiness: "ready" })).total).toBe(0);

    await t.admin.confirmOfferPricing(t.offer.id, { priceUnit: "unit" }, "ana");
    const after = (await t.admin.listProducts({ q: "MATHIAS" })).items[0];
    expect(after.readiness).toEqual({ ready: true, issues: [] });
    expect(after).toMatchObject({ priceUnit: "unit", unitConfirmed: true });
    expect((await t.admin.listProducts({ readiness: "ready" })).total).toBe(1);
    await expect(t.admin.confirmOfferPricing(t.offer.id, { priceUnit: "<script>" }, "ana")).rejects.toMatchObject({ code: "validation_error" });
  });

  it("no se comparan importes de ofertas sin unidad confirmada ni se marca «la más barata»", async () => {
    const t = await setup();
    const a = (await t.admin.listProducts({ q: "MATHIAS" })).items[0];
    const b = (await t.admin.listProducts({ q: "MAGNUS" })).items[0];
    const cmp = await t.admin.compareProducts([a.id, b.id]);
    expect(cmp.count).toBe(2);
    expect(cmp.groups).toHaveLength(1);
    expect(cmp.groups[0]).toMatchObject({ comparable: false, priceUnit: null });
    expect(cmp.groups[0].offers.some((o) => o.cheapest)).toBe(false);

    await t.admin.confirmOfferPricing(a.id, { priceUnit: "unit" }, "ana");
    await t.admin.confirmOfferPricing(b.id, { priceUnit: "unit" }, "ana");
    const ok = await t.admin.compareProducts([a.id, b.id]);
    expect(ok.groups[0]).toMatchObject({ comparable: true, priceUnit: "unit" });
    expect(ok.groups[0].offers.filter((o) => o.cheapest).map((o) => o.name)).toEqual(["Columpio KIDS MATHIAS"]); // 226,40 < 261,69
  });
});

describe("circuito completo: proveedor → material propio → presupuesto → borrador web", () => {
  it("recorre los cuatro pasos sin publicar, sin filtrar costes y sin tocar presupuestos históricos", async () => {
    const t = await setup();

    // Presupuesto histórico previo: no debe cambiar
    const customer = await t.backoffice.createCustomer({ name: "Cliente histórico", email: "c@example.com", phone: "", address: "", city: "", postalCode: "", country: "ES", taxId: "", notes: "" } as never, "ana");
    const historic = await t.backoffice.createEstimate(
      { customerId: customer.id, estimateNumber: "EST-2025-001", subtotalAmount: "100", discountAmount: "0", discountPercent: "0", taxableAmount: "100", taxRate: "21", taxAmount: "21", totalAmount: "121", status: "sent", source: "manual", customNotes: "", internalNotes: "" } as never,
      [{ concept: "Línea histórica", quantity: "1", unit: "un", unitPrice: "100", discountPercent: "0", subtotalAmount: "100" } as never],
      "ana",
    );
    const historicSnapshot = JSON.stringify(await t.backoffice.getEstimate(historic.id));

    // 1) PROVEEDOR: oferta leída de la web. Se confirma la unidad y se registra el coste profesional confirmado.
    await t.admin.confirmOfferPricing(t.offer.id, { priceUnit: "unit" }, "ana");
    await t.admin.setProfessionalCost(t.offer.id, { amount: "170", priceUnit: "unit" }, "ana");

    // 2) MATERIAL PROPIO: se crea pendiente de aprobación, sin SKU ni FC
    const m = await t.admin.createMaterial({ name: "Columpio infantil KIDS (abeto)", fromProductId: t.offer.id }, "ana");
    expect(m).toMatchObject({ status: "pending_approval", woSku: null, fcReference: null, selectedForQuotes: false });
    await expect(t.admin.setMaterialFlags(m.id, { selectedForQuotes: true }, "ana")).rejects.toMatchObject({ code: "validation_error" });
    await expect(t.bridge.buildQuoteLine(m.id, "1")).rejects.toThrow(/no se puede presupuestar/);
    await expect(t.bridge.createWebDraft(m.id, { categoryId: "cat_pergolas" }, "ana")).rejects.toMatchObject({ code: "validation_error" });

    await t.admin.updateMaterial(m.id, { salePrice: "399" }, "ana");
    await t.admin.approveMaterial(m.id, "ana");
    await t.admin.approveSku(m.id, { woSku: "WO-COL-0001", fcReference: "FC-77" }, "ana");
    await t.admin.setMaterialFlags(m.id, { selectedForQuotes: true, favorite: true }, "ana");
    const listed = (await t.admin.listMaterials()).find((x) => x.id === m.id)!;
    expect(listed).toMatchObject({ status: "approved", selectedForQuotes: true, favorite: true, quoteReadiness: { ready: true } });
    // los tres identificadores son independientes: FC, SKU propio y referencia/código del proveedor
    expect({ fc: listed.fcReference, sku: listed.woSku, supplierRef: t.offer.externalId, supplierSku: t.offer.data.originalReference }).toEqual({ fc: "FC-77", sku: "WO-COL-0001", supplierRef: "3363", supplierSku: "103645" });

    // 3) PRESUPUESTO: línea con precio de VENTA, coste solo si está confirmado; crea un BORRADOR nuevo
    const line = await t.bridge.buildQuoteLine(m.id, "2");
    expect(line).toMatchObject({ concept: "[WO-COL-0001] Columpio infantil KIDS (abeto)", unit: "un", unitPrice: "399.00", subtotalAmount: "798.00", unitCost: "170.00", costIssues: [] });
    const { estimate } = await t.bridge.createDraftEstimate({ customerId: customer.id, items: [{ materialId: m.id, quantity: "2" }] }, "ana");
    expect(estimate).toMatchObject({ status: "draft", subtotalAmount: "798.00", totalAmount: "965.58", estimatedCost: "340.00", marginAmount: "458.00" });
    expect(JSON.stringify(await t.backoffice.getEstimate(historic.id))).toBe(historicSnapshot); // histórico intacto

    // 4) BORRADOR WEB: nunca publicado; sin costes ni proveedor en lo público
    const draft = await t.bridge.createWebDraft(m.id, { categoryId: "cat_pergolas" }, "ana");
    expect(draft).toMatchObject({ status: "draft", existing: false });
    const again = await t.bridge.createWebDraft(m.id, { categoryId: "cat_pergolas" }, "ana");
    expect(again).toMatchObject({ productId: draft.productId, existing: true }); // idempotente: no duplica
    const rec = await t.web.admin.get("products", draft.productId);
    expect(rec.status).toBe("draft");
    expect(rec.published).toBeNull();
    const d = rec.draft as { name: string; price: { kind: string; amount: string | null; unit: string }; internal: { purchaseCost: string | null; internalCode: string; supplierName: string } };
    expect(d.name).toBe("Columpio infantil KIDS (abeto)");
    expect(d.price).toMatchObject({ kind: "exact", amount: "399.00", unit: "unit" });
    expect(d.internal).toMatchObject({ purchaseCost: null, internalCode: "WO-COL-0001", supplierName: "Virutalia" });

    // Aún no es visible en la web pública
    let c = await t.web.publicContent.catalog();
    expect(JSON.stringify(c.listProducts({ pageSize: 100 }))).not.toContain("Columpio infantil KIDS");

    // Y si alguien lo publica después, la proyección pública NO expone nada interno (ni coste, ni proveedor, ni referencias)
    // El borrador NO se puede publicar tal cual: falta la descripción (la escribe una persona)
    expect(await t.web.admin.validate("products", draft.productId)).toEqual(["La descripción es obligatoria para publicar"]);
    const saved = await t.web.admin.saveDraft("products", draft.productId, { ...(rec.draft as object), description: "Columpio de madera de abeto tratado para jardín." }, rec.revision, "ana");
    await t.web.admin.publish("products", draft.productId, saved.revision, "ana");
    c = await t.web.publicContent.catalog();
    const pub = JSON.stringify(c.getProduct(d.name.toLowerCase().includes("columpio") ? (rec.draft as { slug: string }).slug : "x").item);
    expect(pub).toContain("Columpio infantil KIDS");
    for (const word of FORBIDDEN) expect(pub).not.toContain(word);
    expect(await t.products.get(t.offer.id)).toMatchObject({ approvedForWeb: false }); // la aprobación web de la oferta es otra marca
  });

  it("sin coste confirmado o con unidad distinta, la línea sigue pudiéndose hacer pero SIN coste (nunca se estima)", async () => {
    const t = await setup();
    const m = await t.admin.createMaterial({ name: "Columpio X", fromProductId: t.offer.id, unit: "unit" }, "ana");
    await t.admin.updateMaterial(m.id, { salePrice: "300" }, "ana");
    await t.admin.approveMaterial(m.id, "ana");
    await t.admin.setMaterialFlags(m.id, { selectedForQuotes: true }, "ana");
    const line = await t.bridge.buildQuoteLine(m.id, "1");
    expect(line.unitCost).toBeNull();
    expect(line.costIssues).toEqual(expect.arrayContaining(["Oferta preferida no apta: Unidad sin confirmar", "Sin coste profesional confirmado"]));
    const { estimate } = await t.bridge.createDraftEstimate({ customerId: (await t.backoffice.createCustomer({ name: "C", email: "c@e.com" } as never, "a")).id, items: [{ materialId: m.id, quantity: "1" }] }, "ana");
    expect(estimate.estimatedCost ?? null).toBeNull();
    await expect(t.bridge.buildQuoteLine(m.id, "0")).rejects.toMatchObject({ code: "validation_error" });
    await expect(t.bridge.buildQuoteLine(m.id, "-1")).rejects.toMatchObject({ code: "validation_error" });
  });

  it("enviar ofertas a Productos copia datos e imágenes, guarda el coste solo en lo interno y calcula venta con margen", async () => {
    const t = await setup();
    const other = (await t.admin.listProducts({ q: "MAGNUS" })).items[0];
    const first = await t.bridge.sendOffersToProducts([t.offer.id, other.id, "no-existe"], { categoryId: "cat_pergolas" }, "ana");
    expect(first.map((r) => r.outcome)).toEqual(["created", "created", "error"]);
    expect(first[0].imagesSaved).toBeGreaterThan(0);

    const rec = await t.web.admin.get("products", first[0].productId!);
    expect(rec).toMatchObject({ status: "draft", published: null });
    const d = rec.draft as { name: string; price: { kind: string; amount: string | null }; heroImageId: string | null; internal: { supplierUrl: string; purchaseCost: string | null; marginPct: string | null; privateNotes: string } };
    expect(d.name).toBe(t.offer.data.name);
    expect(d.heroImageId).toMatch(/^med_test/);
    expect(d.internal).toMatchObject({ supplierUrl: t.offer.data.url, marginPct: "30.00" });
    expect(d.internal.purchaseCost).toMatch(/^\d+\.\d{2}$/);
    // La unidad del precio del proveedor está sin confirmar: no se calcula precio de venta público
    expect(d.price.kind).toBe("on_request");
    expect(d.internal.privateNotes).toContain("NO se calcula precio de venta");

    // Un borrador sin tocar se completa si ahora se elige la unidad: precio de venta = coste + 30 %
    const again = await t.bridge.sendOffersToProducts([t.offer.id], { categoryId: "cat_pergolas", marginPct: 30, assumeUnit: "unit" }, "ana");
    expect(again[0]).toMatchObject({ outcome: "updated", productId: first[0].productId, priced: true });
    const upgraded = (await t.web.admin.get("products", first[0].productId!)).draft as { price: { kind: string; amount: string; unit: string }; internal: { purchaseCost: string } };
    const cents = Math.round(toCentsRounded(upgraded.internal.purchaseCost)! * 1.3);
    expect(upgraded.price).toMatchObject({ kind: "exact", unit: "unit", amount: `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}` });

    // Ya editado (revisión > 1): no se pisa ni se duplica
    const third = await t.bridge.sendOffersToProducts([t.offer.id], { categoryId: "cat_pergolas" }, "ana");
    expect(third[0]).toMatchObject({ outcome: "existing", productId: first[0].productId });
    await expect(t.bridge.sendOffersToProducts([], { categoryId: "cat_pergolas" }, "ana")).rejects.toMatchObject({ code: "validation_error" });
    await expect(t.bridge.sendOffersToProducts([t.offer.id], { categoryId: "" }, "ana")).rejects.toMatchObject({ code: "validation_error" });
    await expect(t.bridge.sendOffersToProducts([t.offer.id], { categoryId: "cat_pergolas", marginPct: -5 }, "ana")).rejects.toMatchObject({ code: "validation_error" });
  });
  it("FC y SKU son únicos y la aprobación del material exige oferta y unidad", async () => {
    const t = await setup();
    const a = await t.admin.createMaterial({ name: "Sin oferta" }, "ana");
    await expect(t.admin.approveMaterial(a.id, "ana")).rejects.toMatchObject({ code: "validation_error" });
    const m1 = await t.admin.createMaterial({ name: "M1", fromProductId: t.offer.id, unit: "unit" }, "ana");
    const other = (await t.admin.listProducts({ q: "MAGNUS" })).items[0];
    const m2 = await t.admin.createMaterial({ name: "M2", fromProductId: other.id, unit: "unit" }, "ana");
    await t.admin.approveSku(m1.id, { woSku: "WO-AAA-1", fcReference: "FC-1" }, "ana");
    await expect(t.admin.approveSku(m2.id, { woSku: "WO-BBB-1", fcReference: "FC-1" }, "ana")).rejects.toMatchObject({ code: "conflict" });
    await expect(t.admin.approveSku(m2.id, { woSku: "WO-AAA-1" }, "ana")).rejects.toMatchObject({ code: "conflict" });
  });
});
