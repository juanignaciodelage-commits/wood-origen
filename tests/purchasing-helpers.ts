import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import type { AuditEntry, AuditLog, Clock, IdGenerator } from "@/core/application/ports";
import {
  SupplierAccessError,
  type CanonicalMaterialRepository,
  type SupplierCategoryRepository,
  type FetchedPage,
  type HttpFetcher,
  type PriceHistoryRepository,
  type SupplierProductRepository,
  type SupplierRepository,
  type SyncLock,
  type SyncRunRepository,
} from "@/core/application/ports/purchasing-ports";
import { PurchasingAdminService } from "@/core/application/purchasing/purchasing-admin-service";
import { SupplierSyncService } from "@/core/application/purchasing/sync-service";
import {
  JsonCanonicalMaterialRepository,
  JsonSupplierCategoryRepository,
  JsonPriceHistoryRepository,
  JsonSupplierProductRepository,
  JsonSupplierRepository,
  JsonSyncLock,
  JsonSyncRunRepository,
} from "@/core/infrastructure/persistence/purchasing-json-repositories";
import { adapterKeyForUrl, getAdapter, KNOWN_SUPPLIERS } from "@/core/infrastructure/suppliers/registry";

export const fixture = (name: string) => readFileSync(path.join(__dirname, "fixtures", "virutalia", name), "utf8");

/** Reloj controlable. */
export class FakeClock implements Clock {
  constructor(public t = new Date("2026-12-04T10:00:00Z")) {}
  now() {
    return new Date(this.t);
  }
  advance(ms: number) {
    this.t = new Date(this.t.getTime() + ms);
  }
}

/** Genera la ficha de un producto Virutalia con la estructura real (plantilla = ficha real guardada como fixture). */
export function virutaliaProductHtml(id: string, name: string, price: string) {
  return fixture("product-3363.html")
    .replace(/Columpio KIDS MATHIAS/g, name)
    .replace("addToCart('3363')", `addToCart('${id}')`)
    .replace("226,40&euro;", `${price}&euro;`);
}

export type Route = string | ((url: string) => string | Error);

/** Fetcher en memoria: sirve HTML de fixtures y permite simular fallos. */
export class FakeFetcher implements HttpFetcher {
  requests: string[] = [];
  constructor(public routes: Record<string, Route>) {}
  async get(url: string): Promise<FetchedPage> {
    this.requests.push(url);
    const r = this.routes[url];
    if (r === undefined) throw new SupplierAccessError("http", "404", url, 404);
    const out = typeof r === "function" ? r(url) : r;
    if (out instanceof Error) throw out;
    return { url, status: 200, contentType: "text/html", body: out };
  }
}

export const CAT26 = "https://virutalia.com/catalogo/prod/juego-infantil/26";

/** Rutas de la categoría 26 con N productos (los primeros del listado real). */
export function virutaliaRoutes(opts: { priceOverrides?: Record<string, string>; failIds?: Record<string, Error>; categoryHtml?: string } = {}): Record<string, Route> {
  const html = opts.categoryHtml ?? fixture("category-26.html");
  const routes: Record<string, Route> = { [CAT26]: html };
  const re = /\{id:"(\d+)", name:"([^"]+)", price:([\d.]+).*?details: "\.\/([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const [, id, name, price, details] = m;
    const url = `https://virutalia.com/${details}`;
    const err = opts.failIds?.[id];
    routes[url] = err ? () => err : virutaliaProductHtml(id, name, (opts.priceOverrides?.[id] ?? price).replace(".", ","));
  }
  return routes;
}

class MemoryAudit implements AuditLog {
  entries: AuditEntry[] = [];
  async append(e: AuditEntry) {
    this.entries.push(e);
  }
  async recent() {
    return this.entries;
  }
}

export interface PurchasingRepos {
  suppliers: SupplierRepository;
  products: SupplierProductRepository;
  history: PriceHistoryRepository;
  runs: SyncRunRepository;
  lock: SyncLock;
  materials: CanonicalMaterialRepository;
  categories: SupplierCategoryRepository;
}

export function jsonRepos(dir: string): PurchasingRepos {
  return {
    suppliers: new JsonSupplierRepository(dir),
    products: new JsonSupplierProductRepository(dir),
    history: new JsonPriceHistoryRepository(dir),
    runs: new JsonSyncRunRepository(dir),
    lock: new JsonSyncLock(dir),
    materials: new JsonCanonicalMaterialRepository(dir),
    categories: new JsonSupplierCategoryRepository(dir),
  };
}

export function createPurchasingApp(fetcher: HttpFetcher, clock = new FakeClock(), makeRepos: (dir: string) => PurchasingRepos = jsonRepos) {
  const dir = mkdtempSync(path.join(tmpdir(), "wo-purchasing-"));
  const { suppliers, products, history, runs, lock, materials, categories } = makeRepos(dir);
  let n = 0;
  const ids: IdGenerator = { next: (p) => `${p}_${(++n).toString(16)}${randomBytes(2).toString("hex")}` };
  const audit = new MemoryAudit();
  const admin = new PurchasingAdminService(suppliers, products, history, runs, categories, materials, audit, clock, ids, KNOWN_SUPPLIERS, adapterKeyForUrl);
  const sync = new SupplierSyncService(suppliers, products, history, runs, lock, categories, getAdapter, () => fetcher, clock, ids);
  return { dir, clock, suppliers, products, history, runs, lock, materials, categories, admin, sync, audit, ids };
}

export const HOME = "https://virutalia.com/";
export const ROOT_URLS: Record<string, string> = {
  "19": "https://virutalia.com/catalogo/caseta-madera/19",
  "20": "https://virutalia.com/catalogo/pergola-madera/20",
  "21": "https://virutalia.com/catalogo/tarima-pavimento/21",
  "22": "https://virutalia.com/catalogo/valla-celosia/22",
  "23": "https://virutalia.com/catalogo/jardinera-madera/23",
  "24": "https://virutalia.com/catalogo/mobiliario-exterior/24",
  "25": "https://virutalia.com/catalogo/productos-adicionales/25",
};
export const LEAF_URLS: Record<string, string> = {
  "38": "https://virutalia.com/catalogo/prod/tarima-pino-flandes/38",
  "39": "https://virutalia.com/catalogo/prod/tarima-madera-tropical/39",
  "40": "https://virutalia.com/catalogo/prod/tarima-bambu/40",
  "41": "https://virutalia.com/catalogo/prod/tarima-madera-artificial/41",
  "42": "https://virutalia.com/catalogo/prod/pavimento-ceramico/42",
};

/**
 * Sitio Virutalia completo (portada → 7 raíces → hojas). Las páginas reales guardadas como fixture son: portada, raíz 21,
 * hoja 26 y hoja 38; el resto de raíces/hojas reutilizan el listado de la hoja 26 para poder probar la estructura sin red.
 */
export function virutaliaSiteRoutes(): Record<string, Route> {
  const routes: Record<string, Route> = { [HOME]: fixture("home.html"), [ROOT_URLS["21"]]: fixture("category-21.html") };
  const leaf26 = fixture("category-26.html");
  for (const [id, url] of Object.entries(ROOT_URLS)) if (id !== "21") routes[url] = leaf26;
  for (const [id, url] of Object.entries(LEAF_URLS)) routes[url] = id === "38" ? fixture("category-38.html") : leaf26;
  Object.assign(routes, virutaliaRoutes({ categoryHtml: fixture("category-26.html") }), virutaliaRoutes({ categoryHtml: fixture("category-38.html") }));
  routes[CAT26] = leaf26;
  return routes;
}