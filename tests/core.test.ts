import { describe, expect, it } from "vitest";
import { createTestApp } from "./helpers";

const FORBIDDEN = [
  "purchaseCost",
  "marginPct",
  "supplier",
  "privateNotes",
  "internalCode",
  "internalReviewStatus",
  "selectedForWeb",
  "clientName",
  "costPerUnit",
  "internal",
  "draft",
];

describe("proyección pública", () => {
  it("no filtra ningún dato interno en ninguna respuesta pública", async () => {
    const app = await createTestApp();
    const c = await app.publicContent.catalog();
    const everything = JSON.stringify({
      company: c.getCompany(),
      categories: c.listCategories(),
      products: c.listProducts({ pageSize: 48 }),
      product: c.listProducts({ pageSize: 48 }).items.map((p) => c.getProduct(p.id).item),
      services: c.listServices().map((s) => c.getService(s.id).item),
      projects: c.listProjects().map((p) => c.getProject(p.id).item),
      faqs: c.listFaqs(),
      sitemap: c.sitemapEntries(),
    });
    for (const word of FORBIDDEN) expect(everything).not.toContain(word);
  });

  it("solo expone variantes autorizadas y filtros de atributos reales", async () => {
    const app = await createTestApp();
    const rec = await app.admin.get("products", "prd_iroko");
    const draft = structuredClone(rec.draft) as any;
    draft.variants[0].published = false;
    const saved = await app.admin.saveDraft("products", "prd_iroko", draft, rec.revision, "test");
    // El borrador no altera lo público hasta publicar
    let c = await app.publicContent.catalog();
    expect(c.getProduct("iroko").item.variants).toHaveLength(3);
    await app.admin.publish("products", "prd_iroko", saved.revision, "test");
    c = await app.publicContent.catalog();
    expect(c.getProduct("iroko").item.variants).toHaveLength(2);
    const list = c.listProducts({ category: "tarimas", attrs: { Tono: ["Oscuro"] } });
    expect(list.facets.map((f) => f.label)).toContain("Tono");
    expect(list.items.length).toBeGreaterThan(0);
  });

  it("actualizar el coste interno no altera el precio público", async () => {
    const app = await createTestApp();
    const rec = await app.admin.get("products", "prd_pino");
    const draft = structuredClone(rec.draft) as any;
    draft.internal.purchaseCost = "99.00";
    await app.admin.saveDraft("products", "prd_pino", draft, rec.revision, "test");
    const c = await app.publicContent.catalog();
    expect(c.getProduct("pino-autoclave").item.price.amount).toBe("42.90");
  });
});

describe("flujo editorial", () => {
  it("rechaza ediciones con revisión antigua", async () => {
    const app = await createTestApp();
    const rec = await app.admin.get("faqs", "faq_1");
    await app.admin.saveDraft("faqs", "faq_1", rec.draft, rec.revision, "a");
    await expect(app.admin.saveDraft("faqs", "faq_1", rec.draft, rec.revision, "b")).rejects.toMatchObject({
      code: "revision_conflict",
    });
  });

  it("mantiene redirecciones al cambiar el slug y devuelve 410 al retirar", async () => {
    const app = await createTestApp();
    const rec = await app.admin.get("services", "srv_pergolas");
    const draft = { ...(rec.draft as any), slug: "pergolas-a-medida" };
    const saved = await app.admin.saveDraft("services", "srv_pergolas", draft, rec.revision, "t");
    await app.admin.publish("services", "srv_pergolas", saved.revision, "t");
    let c = await app.publicContent.catalog();
    expect(c.getService("montaje-de-pergolas").matchedBy).toBe("previous-slug");
    expect(c.getService("srv_pergolas").item.slug).toBe("pergolas-a-medida");
    await app.admin.unpublish("services", "srv_pergolas", "t");
    c = await app.publicContent.catalog();
    expect(() => c.getService("pergolas-a-medida")).toThrowError(/ya no está disponible/);
  });

  it("bloquea publicar con relaciones no publicadas y retirar categorías en uso", async () => {
    const app = await createTestApp();
    await expect(app.admin.unpublish("categories", "cat_tarimas", "t")).rejects.toMatchObject({ code: "conflict" });
    const rec = await app.admin.get("products", "prd_valla_lamas");
    const draft = { ...(rec.draft as any), serviceIds: ["srv_no_existe"] };
    const saved = await app.admin.saveDraft("products", "prd_valla_lamas", draft, rec.revision, "t");
    await expect(app.admin.publish("products", "prd_valla_lamas", saved.revision, "t")).rejects.toMatchObject({
      code: "validation_error",
    });
  });

  it("valida precios: on_request no admite importe y no se muestra como 0", async () => {
    const app = await createTestApp();
    const rec = await app.admin.get("products", "prd_castano");
    const draft = structuredClone(rec.draft) as any;
    draft.price = { ...draft.price, kind: "on_request", amount: "10.00" };
    await expect(app.admin.saveDraft("products", "prd_castano", draft, rec.revision, "t")).rejects.toMatchObject({
      code: "validation_error",
    });
  });
});

describe("solicitudes y estimaciones", () => {
  const base = {
    type: "quote",
    contact: { name: "Ana Pérez", email: "ana@example.com", phone: "" },
    message: "Quiero un presupuesto",
    serviceId: "srv_restauracion",
    quantity: { value: 25, unit: "m2" },
    privacyAccepted: true,
    idempotencyKey: "key-12345678",
  };

  it("calcula la estimación en el backend (25 m² × 39 € = 975 €) y guarda la solicitud una sola vez", async () => {
    const app = await createTestApp();
    const first = await app.submit.submit({ ...base, price: "1.00", total: "1" }, "ip1");
    const retry = await app.submit.submit(base, "ip1");
    expect(retry.reference).toBe(first.reference);
    expect(retry.duplicate).toBe(true);
    const all = await app.requests.list();
    expect(all).toHaveLength(1);
    expect(all[0].estimate?.amount).toBe("975.00");
    expect(all[0].estimate?.requiresQuote).toBe(false);
    expect(JSON.stringify(all[0])).not.toContain('"price"');
  });

  it("aplica mínimo, rechaza IDs inexistentes, honeypot y falta de privacidad", async () => {
    const app = await createTestApp();
    const c = await app.publicContent.catalog();
    expect(c.estimate("restauracion-de-madera", 5).amount).toBe("290.00");
    expect(() => c.estimate("restauracion-de-madera", 9999)).toThrow();
    await expect(app.submit.submit({ ...base, serviceId: "srv_x", idempotencyKey: "key-aaaaaaaa" }, "ip2")).rejects.toMatchObject({ code: "validation_error" });
    await expect(app.submit.submit({ ...base, privacyAccepted: false, idempotencyKey: "key-bbbbbbbb" }, "ip2")).rejects.toMatchObject({ code: "validation_error" });
    await app.submit.submit({ ...base, website: "http://spam", idempotencyKey: "key-cccccccc" }, "ip3");
    expect(await app.requests.list()).toHaveLength(0);
  });

  it("limita el número de envíos por cliente", async () => {
    const app = await createTestApp();
    for (let i = 0; i < 5; i++) await app.submit.submit({ ...base, idempotencyKey: `key-rate-${i}0000` }, "ipX");
    await expect(app.submit.submit({ ...base, idempotencyKey: "key-rate-999999" }, "ipX")).rejects.toMatchObject({ code: "rate_limited" });
  });
});

describe("imágenes", () => {
  it("valida la firma real del archivo y el tamaño", async () => {
    const app = await createTestApp();
    await expect(app.media.upload({ bytes: new TextEncoder().encode("<svg onload=alert(1)>"), originalName: "x.png" }, "t")).rejects.toMatchObject({ code: "unsupported_media" });
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const asset = await app.media.upload({ bytes: png, originalName: "ok.png", alt: "Prueba" }, "t");
    expect(asset.mime).toBe("image/png");
    await expect(app.media.upload({ bytes: new Uint8Array(6 * 1024 * 1024), originalName: "big.png" }, "t")).rejects.toMatchObject({ code: "payload_too_large" });
  });
});
