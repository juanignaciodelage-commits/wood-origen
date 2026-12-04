/**
 * Mismo escenario de sincronización contra el adaptador PRISMA (SQLite temporal creado con la migración real).
 */
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { afterAll, describe, expect, it } from "vitest";
import {
  PrismaCanonicalMaterialRepository,
  PrismaSupplierCategoryRepository,
  PrismaPriceHistoryRepository,
  PrismaSupplierProductRepository,
  PrismaSupplierRepository,
  PrismaSyncLock,
  PrismaSyncRunRepository,
} from "@/core/infrastructure/prisma/purchasing-prisma-repositories";
import { CAT26, createPurchasingApp, FakeClock, FakeFetcher, fixture, virutaliaRoutes } from "./purchasing-helpers";

const dbFile = path.join(mkdtempSync(path.join(tmpdir(), "wo-prisma-")), "test.db");
const db = new PrismaClient({ datasources: { db: { url: `file:${dbFile.replace(/\\/g, "/")}` } } });
afterAll(() => db.$disconnect());

async function migrate() {
  for (const m of ["20261204150000_purchasing_central", "20261204170000_purchasing_catalog_levels"]) {
    const sql = readFileSync(path.join(__dirname, "..", "prisma", "migrations", m, "migration.sql"), "utf8");
    for (const stmt of sql.split(/;\s*\n/).map((s) => s.trim().replace(/^(--[^\r\n]*\r?\n\s*)+/g, "").trim()).filter(Boolean)) await db.$executeRawUnsafe(stmt);
  }
}

describe("Central de Compras sobre Prisma", () => {
  it("upsert sin duplicados, historial, ausentes sin borrar, bloqueo y materiales", async () => {
    await migrate();
    const fetcher = new FakeFetcher(virutaliaRoutes());
    const clock = new FakeClock();
    const app = createPurchasingApp(fetcher, clock, () => ({
      suppliers: new PrismaSupplierRepository(db),
      products: new PrismaSupplierProductRepository(db),
      history: new PrismaPriceHistoryRepository(db),
      runs: new PrismaSyncRunRepository(db),
      lock: new PrismaSyncLock(db),
      materials: new PrismaCanonicalMaterialRepository(db),
      categories: new PrismaSupplierCategoryRepository(db),
    }));
    await app.admin.ensureRegistered();
    await app.admin.ensureRegistered(); // idempotente
    expect(await db.supplier.count()).toBe(1);
    const s = (await app.suppliers.getBySlug("virutalia"))!;

    const r1 = await app.sync.run(s.id, { trigger: "manual" });
    expect(r1.run.status).toBe("completed");
    expect(await db.supplierProduct.count()).toBe(17);

    // segunda pasada con cambio de precio: sin duplicados + historial
    fetcher.routes = virutaliaRoutes({ categoryHtml: fixture("category-26.html").replace("price:226.40", "price:250.00") });
    clock.advance(86_400_000);
    const r2 = await app.sync.run(s.id, { trigger: "cron" });
    expect(r2.run.stats).toMatchObject({ created: 0, priceChanges: 1 });
    expect(await db.supplierProduct.count()).toBe(17);
    const p = (await app.products.getByExternal(s.id, "3363"))!;
    expect((await app.history.listByProduct(p.id)).map((h) => h.amount)).toEqual(["226.40", "250.00"]);

    // campos manuales + material canónico + SKU único
    await app.admin.setProfessionalCost(p.id, { amount: "170" }, "ana");
    const m = await app.admin.createMaterial({ name: "Columpio", fromProductId: p.id }, "ana");
    await app.admin.approveSku(m.id, { woSku: "WO-P-1" }, "ana");
    await expect(app.admin.approveSku((await app.admin.createMaterial({ name: "B" }, "ana")).id, { woSku: "WO-P-1" }, "ana")).rejects.toMatchObject({ code: "conflict" });
    expect((await app.products.get(p.id))).toMatchObject({ canonicalMaterialId: m.id, professionalCost: { amount: "170.00" } });
    const page = await app.admin.listProducts({ link: "linked" });
    expect(page.items[0].canonical).toMatchObject({ woSku: "WO-P-1" });

    // ausente sin borrar (extracción completa)
    fetcher.routes = virutaliaRoutes({ categoryHtml: fixture("category-26.html").replace(/\{id:"15532".*?buySku:"109516"\},/, "") });
    clock.advance(86_400_000);
    const r3 = await app.sync.run(s.id, { trigger: "cron" });
    expect(r3.run.stats.markedAbsent).toBe(1);
    expect(await db.supplierProduct.count()).toBe(17);

    // bloqueo concurrente
    expect(await app.lock.acquire(s.id, "otro", 60_000, clock.now())).toBe(true);
    await expect(app.sync.run(s.id, { trigger: "manual" })).rejects.toMatchObject({ code: "conflict" });
    await app.lock.release(s.id, "otro");

    // el cursor sobrevive en JSON y se reanuda
    clock.advance(8 * 86_400_000);
    fetcher.routes = virutaliaRoutes();
    const part = await app.sync.run(s.id, { trigger: "cron", maxItems: 4 });
    expect(part.run.status).toBe("paused");
    const resumed = await app.sync.run(s.id, { trigger: "cron" });
    expect(resumed.run.id).toBe(part.run.id);
    expect(resumed.run.status).toBe("completed");
    expect(fetcher.requests.includes(CAT26)).toBe(true);
  });
});
