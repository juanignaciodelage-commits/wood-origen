/**
 * Servicio reutilizable de sincronización de un proveedor.
 *
 * - Procesa por lotes con presupuesto de tiempo (`maxMs`); si no termina, la ejecución queda "paused"
 *   con su cursor y la siguiente invocación la REANUDA (también tras reiniciar el proceso: el cursor se guarda).
 * - Dos modos: "discover" (solo descubre categorías y cuenta sus productos: vista previa) y "sync" (extrae productos).
 * - Alcance: proveedor completo, categorías seleccionadas, categorías concretas o URLs de prueba.
 * - Bloqueo por proveedor: no hay dos ejecuciones simultáneas.
 * - Reintentos limitados (fallos transitorios). Bloqueos / robots / dominio no autorizado detienen la
 *   ejecución y se registran como incidencia: NUNCA se eluden. La alternativa es importar una tarifa.
 * - Nunca borra productos. Solo marca "absent" tras una extracción COMPLETA del proveedor entero y sin errores.
 * - Pensado para ser llamado igual desde Admin, Vercel Cron, CLI o un worker externo.
 */
import { AppError } from "../../domain/shared/errors";
import type {
  ListingHint,
  Supplier,
  SupplierCategory,
  SupplierProduct,
  SyncCursor,
  SyncIncident,
  SyncRun,
  SyncRunStatus,
  WorkItem,
} from "../../domain/purchasing/entities";
import { emptyStats } from "../../domain/purchasing/entities";
import { assertAuthorizedUrl } from "../../domain/purchasing/source-policy";
import type { Clock, IdGenerator } from "../ports";
import {
  isAccessError,
  type AdapterContext,
  type HttpFetcher,
  type PriceHistoryRepository,
  type SupplierAdapter,
  type SupplierCategoryRepository,
  type SupplierProductRepository,
  type SupplierRepository,
  type SyncLock,
  type SyncRunRepository,
} from "../ports/purchasing-ports";
import { touchFromListing, upsertSnapshot, type UpsertDeps, type UpsertResult } from "./product-upsert";

export interface SyncOptions {
  trigger: SyncRun["trigger"];
  /** sync (por defecto) o discover (solo categorías). */
  mode?: "sync" | "discover";
  /** Presupuesto de tiempo de esta invocación (ms). Por defecto 45 s (cabe en una función Vercel de 60 s). */
  maxMs?: number;
  /** Tope de elementos procesados en esta invocación. */
  maxItems?: number;
  /** Reanudar una ejecución pausada si existe (por defecto sí). */
  resume?: boolean;
  /** Prueba limitada a estas URLs. No marca ausentes y no cuenta como sincronización del proveedor. */
  onlyUrls?: string[];
  /** Sincronizar solo estas categorías descubiertas (ids de SupplierCategory). */
  categoryIds?: string[];
  /** Sincronizar las categorías seleccionadas (si hay alguna; si no, el proveedor entero). Es lo que usa el cron. */
  useSelectedCategories?: boolean;
  /** Una ficha se vuelve a pedir si su detalle tiene más de N días. */
  detailRefreshDays?: number;
  maxAttempts?: number;
}

export interface SyncOutcome {
  run: SyncRun;
  /** Quedan elementos por procesar: volver a invocar para continuar. */
  resumable: boolean;
}

const DAY = 86_400_000;
const FREQ_MS = { hourly: 3_600_000, daily: 23 * 3_600_000, weekly: 6.9 * DAY } as const;
const STALE_PAUSED_MS = 2 * DAY;
const MAX_DEPTH = 4;
const MAX_DEPTH_DISCOVER = 3;
const MAX_CATEGORIES = 300;
/** Si el listado no publica precio, el precio solo está en la ficha: se relee al menos cada ~20 h (para que una ejecución diaria siempre lo refresque). */
const DETAIL_REFRESH_NO_LISTING_PRICE_MS = 20 * 3_600_000;

export class SupplierSyncService {
  constructor(
    private readonly suppliers: SupplierRepository,
    private readonly products: SupplierProductRepository,
    private readonly history: PriceHistoryRepository,
    private readonly runs: SyncRunRepository,
    private readonly lock: SyncLock,
    private readonly categories: SupplierCategoryRepository,
    private readonly adapterFor: (key: string) => SupplierAdapter,
    /** Fábrica de lector HTTP restringido a los dominios autorizados del proveedor. */
    private readonly fetcherFor: (supplier: Supplier) => HttpFetcher,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  /** ¿Toca sincronizar según la frecuencia configurada? Solo proveedores activos. */
  isDue(supplier: Supplier): boolean {
    if (supplier.status !== "active" || supplier.syncFrequency === "manual") return false;
    if (!supplier.lastSyncAt) return true;
    return this.clock.now().getTime() - new Date(supplier.lastSyncAt).getTime() >= FREQ_MS[supplier.syncFrequency];
  }

  async resumableRun(supplierId: string): Promise<SyncRun | null> {
    const [latest] = await this.runs.list(supplierId, 1);
    if (!latest || latest.status !== "paused") return null;
    return this.clock.now().getTime() - new Date(latest.startedAt).getTime() > STALE_PAUSED_MS ? null : latest;
  }

  /** Para el cron: sincroniza los proveedores activos que lo necesitan (o con una ejecución pausada), repartiendo el tiempo. */
  async runDue(opts: { maxMs: number }): Promise<SyncOutcome[]> {
    const started = this.clock.now().getTime();
    const outcomes: SyncOutcome[] = [];
    for (const supplier of await this.suppliers.list()) {
      if (supplier.status !== "active") continue;
      const remaining = opts.maxMs - (this.clock.now().getTime() - started);
      if (remaining < 3000) break;
      const resumable = await this.resumableRun(supplier.id);
      if (!resumable && !this.isDue(supplier)) continue;
      try {
        outcomes.push(await this.run(supplier.id, { trigger: "cron", maxMs: remaining, useSelectedCategories: true }));
      } catch (e) {
        if (e instanceof AppError && e.code === "conflict") continue; // ya hay otra ejecución en curso
        throw e;
      }
    }
    return outcomes;
  }

  async run(supplierId: string, opts: SyncOptions): Promise<SyncOutcome> {
    const supplier = await this.suppliers.get(supplierId);
    if (!supplier) throw new AppError("not_found", "Proveedor no encontrado");
    if (supplier.status === "archived") throw new AppError("conflict", "El proveedor está archivado: restáuralo para usarlo");

    const maxMs = opts.maxMs ?? 45_000;
    const owner = this.ids.next("lock");
    if (!(await this.lock.acquire(supplier.id, owner, maxMs + 60_000, this.clock.now()))) {
      throw new AppError("conflict", "Ya hay una sincronización en curso para este proveedor");
    }
    try {
      return await this.execute(supplier, owner, { ...opts, maxMs });
    } finally {
      await this.lock.release(supplier.id, owner);
    }
  }

  /** Descubre categorías (vista previa del catálogo) sin extraer productos. */
  discover(supplierId: string, opts: Omit<SyncOptions, "mode">): Promise<SyncOutcome> {
    return this.run(supplierId, { ...opts, mode: "discover" });
  }

  private categoryKeyOf(adapter: SupplierAdapter, url: string, externalId?: string | null): string {
    return adapter.categoryKey?.(url) ?? (externalId ? `id:${externalId}` : url.split("#")[0]);
  }

  private async execute(supplier: Supplier, owner: string, opts: SyncOptions & { maxMs: number }): Promise<SyncOutcome> {
    const adapter = this.adapterFor(supplier.adapterKey);
    const fetcher = this.fetcherFor(supplier);
    const ctx: AdapterContext = { fetcher, supplier: { id: supplier.id, name: supplier.name, baseUrl: supplier.baseUrl }, now: () => this.clock.now() };
    const deps: UpsertDeps = { products: this.products, history: this.history, ids: this.ids };
    const maxAttempts = opts.maxAttempts ?? 3;
    const maxItems = opts.maxItems ?? 400;
    const refreshMs = (opts.detailRefreshDays ?? 7) * DAY;
    const t0 = this.clock.now().getTime();
    const discovering = opts.mode === "discover";

    let run = (opts.resume !== false ? await this.resumableRun(supplier.id) : null) ?? (await this.startRun(supplier, opts));
    run = { ...run, status: "running", invocations: run.invocations + 1, heartbeatAt: this.clock.now().toISOString() };
    await this.runs.save(run);
    const isDiscovery = run.kind === "discover";

    const cursor: SyncCursor = run.cursor;
    const stats = run.stats;
    let processed = 0;
    let finalStatus: SyncRunStatus | null = null;
    const incident = (i: Omit<SyncIncident, "at">) => run.incidents.push({ at: this.clock.now().toISOString(), ...i });
    const enqueueProduct = (item: WorkItem) => {
      if (item.kind === "product") {
        if (cursor.seen.includes(item.externalId)) return;
        cursor.seen.push(item.externalId);
      }
      cursor.queue.push(item);
    };
    void discovering;

    while (cursor.queue.length > 0) {
      if (this.clock.now().getTime() - t0 >= opts.maxMs || processed >= maxItems) {
        finalStatus = "paused";
        break;
      }
      const item = cursor.queue.shift()!;
      processed++;
      const now = this.clock.now().toISOString();
      try {
        assertAuthorizedUrl(item.url, supplier.allowedHosts);
        if (item.kind === "category") {
          const key = this.categoryKeyOf(adapter, item.url, item.externalId);
          const depthLimit = isDiscovery ? MAX_DEPTH_DISCOVER : MAX_DEPTH;
          if (item.path.length > depthLimit || cursor.visitedCategories.includes(key)) continue;
          if (isDiscovery && cursor.visitedCategories.length >= MAX_CATEGORIES) {
            incident({ kind: "parse", url: item.url, message: `Límite de ${MAX_CATEGORIES} categorías alcanzado en el descubrimiento` });
            cursor.coverageComplete = false;
            cursor.queue = [];
            break;
          }
          cursor.visitedCategories.push(key);
          const page = await fetcher.get(item.url);
          stats.requests++;
          const kind = adapter.detectKind(item.url, page.body);
          if (kind === "product") {
            if (isDiscovery) continue; // una ficha no es una categoría
            const data = adapter.readProduct(page.url, page.body, item.path, ctx);
            stats.productsSeen++;
            await this.store(deps, supplier, data, run, now, stats);
            continue;
          }
          if (kind === "unknown") {
            if (isDiscovery) continue; // enlace que no es catálogo: se ignora sin ruido
            throw new ParseError(`No se reconoce el contenido de ${item.url}`);
          }
          const cat = adapter.readCategory(page.url, page.body, ctx);
          stats.categoriesVisited++;
          const path = cat.title && item.path[item.path.length - 1] !== cat.title ? [...item.path, cat.title] : item.path;
          const name = item.name ?? cat.title ?? path[path.length - 1] ?? new URL(item.url).hostname;
          // La portada del proveedor (su URL base) es el punto de entrada, no una categoría: no se registra y sus hijas son raíces.
          const portal = item.url.replace(/\/+$/, "") === supplier.baseUrl.replace(/\/+$/, "");
          if (!portal) await this.recordCategory(supplier.id, key, item, name, path, cat, now);
          for (const sub of cat.subcategories) {
            cursor.queue.push({ kind: "category", url: sub.url, name: sub.name, externalId: sub.externalId, parentKey: portal ? null : key, path: portal ? [] : path, attempts: 0 });
          }
          if (isDiscovery) stats.productsSeen += cat.items.length;
          else for (const p of cat.items) enqueueProduct({ kind: "product", url: p.url, externalId: p.externalId, hint: p.hint, path, attempts: 0 });
          if (cat.nextPageUrl) cursor.queue.push({ kind: "category", url: cat.nextPageUrl, name, parentKey: item.parentKey, path: item.path, attempts: 0 });
        } else {
          stats.productsSeen++;
          const current = await this.products.getByExternal(supplier.id, item.externalId);
          const maxAge = item.hint.price === null ? Math.min(refreshMs, DETAIL_REFRESH_NO_LISTING_PRICE_MS) : refreshMs;
          const fresh =
            current &&
            current.lastDetailAt !== null &&
            this.clock.now().getTime() - new Date(current.lastDetailAt).getTime() < maxAge &&
            current.data.extraction.validation.status !== "invalid" &&
            current.data.name === item.hint.name;
          if (current && fresh) {
            this.record(run, await touchFromListing(deps, current, item.hint, run.id, now), stats);
            continue;
          }
          const page = await fetcher.get(item.url);
          stats.requests++;
          const data = adapter.readProduct(page.url, page.body, item.path, ctx, item.hint);
          await this.store(deps, supplier, data, run, now, stats);
        }
      } catch (e) {
        if (isAccessError(e)) {
          incident({ kind: e.kind, url: e.url ?? item.url, message: e.message });
          if (e.fatal) {
            // Bloqueo, robots, dominio no autorizado o límite: se detiene y se conserva el cursor. No se insiste.
            cursor.queue.unshift(item);
            cursor.coverageComplete = false;
            stats.errors++;
            finalStatus = e.kind === "rate_limited" ? "paused" : "blocked";
            break;
          }
          if (e.retryable && item.attempts + 1 < maxAttempts) {
            stats.retries++;
            cursor.queue.push({ ...item, attempts: item.attempts + 1 });
            continue;
          }
        } else if (e instanceof AppError && e.code === "forbidden") {
          // Enlace a otro dominio: se omite y se anota, sin parar ni contar como cobertura perdida.
          incident({ kind: "unauthorized_domain", url: item.url, message: e.message });
          continue;
        } else {
          incident({ kind: "parse", url: item.url, message: e instanceof Error ? e.message : String(e) });
        }
        stats.errors++;
        cursor.coverageComplete = false;
      }
      if (processed % 5 === 0) {
        run.heartbeatAt = this.clock.now().toISOString();
        await this.lock.extend(supplier.id, owner, opts.maxMs + 60_000, this.clock.now());
        await this.runs.save(run);
      }
    }

    if (!finalStatus) {
      finalStatus = stats.errors > 0 || !cursor.coverageComplete ? "partial" : "completed";
      if (!isDiscovery && cursor.coverageComplete && !cursor.scoped && stats.errors === 0) stats.markedAbsent = await this.markAbsent(supplier.id, run.id);
    }
    const finishedAt = this.clock.now().toISOString();
    run = { ...run, status: finalStatus, heartbeatAt: finishedAt, finishedAt: finalStatus === "paused" ? null : finishedAt };
    await this.runs.save(run);
    if (finalStatus !== "paused") await this.finish(supplier, run, finishedAt, isDiscovery);
    return { run, resumable: finalStatus === "paused" && cursor.queue.length > 0 };
  }

  private async finish(supplier: Supplier, run: SyncRun, finishedAt: string, isDiscovery: boolean) {
    const cursor = run.cursor;
    const next: Supplier = { ...supplier, updatedAt: finishedAt };
    if (isDiscovery) {
      if (run.status !== "blocked") next.discoveredAt = finishedAt;
    } else {
      for (const key of cursor.visitedCategories) {
        const c = await this.categories.getByKey(supplier.id, key);
        if (c) await this.categories.update(c.id, (x) => ({ ...x, lastSyncAt: finishedAt, lastRunId: run.id, lastRunStatus: run.status, updatedAt: finishedAt }));
      }
      if (cursor.countsAsSync ?? !cursor.scoped) {
        next.lastSyncAt = finishedAt;
        next.lastSyncStatus = run.status;
      }
    }
    if (run.status === "blocked") {
      const last = run.incidents[run.incidents.length - 1];
      next.compatibility = { status: "blocked", detail: last?.message ?? "El sitio bloquea la lectura automática", checkedAt: finishedAt };
    } else if (!isDiscovery && run.stats.created + run.stats.updated + run.stats.unchanged > 0 && supplier.compatibility?.status !== "compatible") {
      next.compatibility = { status: "compatible", detail: "Lectura correcta del catálogo", checkedAt: finishedAt };
    }
    await this.suppliers.save(next);
  }

  private async recordCategory(supplierId: string, key: string, item: WorkItem & { kind: "category" }, name: string, path: string[], cat: { subcategories: unknown[]; items: unknown[] }, now: string) {
    const kind: SupplierCategory["kind"] = cat.subcategories.length > 0 ? "branch" : cat.items.length > 0 ? "leaf" : "unknown";
    await this.categories.upsert(supplierId, key, (cur) => ({
      id: cur?.id ?? this.ids.next("scat"),
      supplierId,
      key,
      url: item.url,
      parentKey: cur?.parentKey ?? item.parentKey ?? null,
      name: cur?.name && !item.name ? cur.name : name,
      path,
      depth: Math.max(0, path.length - 1),
      kind,
      productCount: kind === "leaf" ? cat.items.length : null,
      selected: cur?.selected ?? false,
      discoveredAt: cur?.discoveredAt ?? now,
      lastSeenAt: now,
      lastSyncAt: cur?.lastSyncAt ?? null,
      lastRunId: cur?.lastRunId ?? null,
      lastRunStatus: cur?.lastRunStatus ?? null,
      createdAt: cur?.createdAt ?? now,
      updatedAt: now,
    }));
  }

  private async planUrls(supplier: Supplier, opts: SyncOptions): Promise<{ items: WorkItem[]; scoped: boolean; countsAsSync: boolean }> {
    const adapter = this.adapterFor(supplier.adapterKey);
    const asItems = (urls: string[]): WorkItem[] => urls.map((url) => ({ kind: "category", url, path: [], attempts: 0 }));
    if (opts.mode === "discover") {
      const urls = [...new Set([supplier.baseUrl, ...supplier.startUrls])];
      return { items: asItems(urls), scoped: true, countsAsSync: false };
    }
    if (opts.onlyUrls?.length) return { items: asItems(opts.onlyUrls), scoped: true, countsAsSync: false };
    if (opts.categoryIds?.length || opts.useSelectedCategories) {
      const all = await this.categories.list(supplier.id);
      const chosen = opts.categoryIds?.length ? all.filter((c) => opts.categoryIds!.includes(c.id)) : all.filter((c) => c.selected && c.kind !== "branch");
      if (opts.categoryIds?.length && chosen.length === 0) throw new AppError("validation_error", "Ninguna de las categorías indicadas existe");
      if (chosen.length > 0) {
        const items = chosen.map((c): WorkItem => ({ kind: "category", url: c.url, name: c.name, externalId: null, parentKey: c.parentKey, path: c.path.slice(0, -1), attempts: 0 }));
        void adapter;
        return { items, scoped: true, countsAsSync: !opts.categoryIds?.length };
      }
    }
    return { items: asItems(supplier.startUrls), scoped: false, countsAsSync: true };
  }

  private async startRun(supplier: Supplier, opts: SyncOptions): Promise<SyncRun> {
    const plan = await this.planUrls(supplier, opts);
    if (plan.items.length === 0) throw new AppError("validation_error", "El proveedor no tiene URLs de arranque");
    for (const i of plan.items) assertAuthorizedUrl(i.url, supplier.allowedHosts);
    const now = this.clock.now().toISOString();
    return this.runs.create({
      id: this.ids.next("run"),
      supplierId: supplier.id,
      kind: opts.mode === "discover" ? "discover" : "sync",
      trigger: opts.trigger,
      status: "running",
      startedAt: now,
      heartbeatAt: now,
      finishedAt: null,
      cursor: { queue: plan.items, visitedCategories: [], seen: [], coverageComplete: true, scoped: plan.scoped, countsAsSync: plan.countsAsSync },
      stats: emptyStats(),
      changes: [],
      incidents: [],
      invocations: 0,
    });
  }

  private async store(deps: UpsertDeps, supplier: Supplier, data: Parameters<typeof upsertSnapshot>[1]["data"], run: SyncRun, now: string, stats: SyncRun["stats"]) {
    this.record(run, await upsertSnapshot(deps, { supplierId: supplier.id, data, runId: run.id, now, source: "sync" }), stats);
  }

  private record(run: SyncRun, r: UpsertResult, stats: SyncRun["stats"]) {
    if (r.created) stats.created++;
    else if (r.changed) stats.updated++;
    else stats.unchanged++;
    if (r.change) {
      if (run.changes.length < 300) run.changes.push(r.change);
      if (r.change.type === "price_change") stats.priceChanges++;
    }
  }

  /** Marca (sin borrar) los productos que no aparecieron en una extracción completa. */
  private async markAbsent(supplierId: string, runId: string): Promise<number> {
    const now = this.clock.now().toISOString();
    let n = 0;
    for (const p of await this.products.list({ supplierId })) {
      if (p.status === "active" && p.origin === "web" && p.lastRunId !== runId) {
        await this.products.update(p.id, (c): SupplierProduct => ({ ...c, status: "absent", absentSince: c.absentSince ?? now, updatedAt: now }));
        n++;
      }
    }
    return n;
  }
}

class ParseError extends Error {}

export type { ListingHint };
