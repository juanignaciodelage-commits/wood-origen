/**
 * Alta de proveedores desde una URL: analiza la web ANTES de crear nada y deja claro si se puede leer con el
 * adaptador genérico, si necesita un adaptador específico, si bloquea a los lectores automáticos o si solo
 * se puede trabajar con su tarifa. Respeta robots.txt y límites; ante un bloqueo se detiene sin eludirlo.
 */
import { AppError, validation } from "../../domain/shared/errors";
import { hostsForUrl } from "../../domain/purchasing/source-policy";
import type { Supplier, SupplierCompatibility } from "../../domain/purchasing/entities";
import { isAccessError, type HttpFetcher, type SupplierAdapter } from "../ports/purchasing-ports";
import { knownRestrictionFor } from "./known-restrictions";
import type { PurchasingAdminService } from "./purchasing-admin-service";

export interface UrlAnalysis {
  url: string;
  adapterKey: string;
  compatibility: SupplierCompatibility;
  /** Qué se ha encontrado en la página principal (sin extraer nada). */
  found: { kind: "category" | "product" | "unknown" | null; title: string | null; subcategories: number; products: number; sample: string[] };
  /** Instrucción en lenguaje llano de qué hacer a continuación. */
  advice: string;
}

export class SupplierOnboardingService {
  constructor(
    private readonly admin: PurchasingAdminService,
    private readonly adapterFor: (key: string) => SupplierAdapter,
    private readonly adapterKeyForUrl: (url: string) => string,
    /** Lector HTTP restringido a los hosts indicados (mismas garantías que en la sincronización). */
    private readonly fetcherForHosts: (hosts: string[]) => HttpFetcher,
    private readonly now: () => Date,
  ) {}

  async analyze(rawUrl: string, confirmAuthorized: boolean): Promise<UrlAnalysis> {
    if (!confirmAuthorized) throw validation("Confirma que la web permite consultar su catálogo público (términos de uso y robots.txt) antes de analizarla.");
    let url: URL;
    try {
      url = new URL(rawUrl);
    } catch {
      throw validation("La URL no es válida");
    }
    if (url.protocol !== "https:") throw validation("Solo se admiten direcciones https");
    const hosts = hostsForUrl(rawUrl); // rechaza direcciones internas
    const adapterKey = this.adapterKeyForUrl(rawUrl);
    const adapter = this.adapterFor(adapterKey);
    const checkedAt = this.now().toISOString();
    const base = { url: rawUrl, adapterKey };
    const result = (status: SupplierCompatibility["status"], detail: string, advice: string, found?: Partial<UrlAnalysis["found"]>): UrlAnalysis => ({
      ...base,
      compatibility: { status, detail, checkedAt },
      found: { kind: null, title: null, subcategories: 0, products: 0, sample: [], ...found },
      advice,
    });
    try {
      const page = await this.fetcherForHosts(hosts).get(rawUrl);
      const kind = adapter.detectKind(page.url, page.body);
      const ctx = { fetcher: this.fetcherForHosts(hosts), supplier: { id: "analysis", name: url.hostname, baseUrl: url.origin + "/" }, now: this.now };
      if (kind === "category") {
        const cat = adapter.readCategory(page.url, page.body, ctx);
        const found = { kind, title: cat.title, subcategories: cat.subcategories.length, products: cat.items.length, sample: [...cat.subcategories.map((s) => s.name), ...cat.items.map((i) => i.hint.name)].slice(0, 6) };
        if (found.subcategories + found.products === 0) return result("needs_adapter", "Se reconoce como categoría pero no se ha encontrado ninguna subcategoría ni producto.", "Hace falta un adaptador específico para esta web (o importar su tarifa).", found);
        return result(
          "compatible",
          adapterKey === "generic" ? "Compatible con el lector genérico (datos estructurados estándar)." : `Compatible con el adaptador específico «${adapterKey}».`,
          "Añade el proveedor y pulsa «Descubrir catálogo» para ver su estructura antes de importar nada.",
          found,
        );
      }
      if (kind === "product") {
        try {
          const p = adapter.readProduct(page.url, page.body, [], ctx);
          return result("compatible", "La ficha publica datos de producto legibles.", "Añade el proveedor; después descubre su catálogo desde la página de categorías.", { kind, title: p.name, products: 1, sample: [p.name] });
        } catch (e) {
          return result("needs_adapter", e instanceof Error ? e.message : "No se pudo leer la ficha.", "Hace falta un adaptador específico para esta web (o importar su tarifa).", { kind });
        }
      }
      return result(
        "needs_adapter",
        "La web no publica datos estructurados de producto (schema.org / JSON-LD / microdatos) ni una estructura de catálogo conocida.",
        "REQUIERE ADAPTADOR ESPECÍFICO. Alternativas sin programar: importar su tarifa (JSON, CSV o Excel) o solicitarle un feed autorizado.",
        { kind: "unknown" },
      );
    } catch (e) {
      if (isAccessError(e)) {
        if (e.kind === "blocked" || e.kind === "robots") {
          return result("blocked", e.message, "La web bloquea la lectura automática. NO se intenta eludir. Importa su tarifa (JSON, CSV o Excel) o pide al proveedor un feed/permiso.", { kind: null });
        }
        if (e.kind === "rate_limited") return result("unknown", e.message, "El sitio pide reducir el ritmo de peticiones. Inténtalo más tarde.");
        if (e.kind === "unauthorized_domain") throw new AppError("forbidden", e.message);
        return result("unknown", e.message, "No se pudo comprobar ahora mismo (red o servidor). Inténtalo de nuevo más tarde.");
      }
      throw e;
    }
  }

  /** Analiza y da de alta. Los proveedores bloqueados o que requieren adaptador se crean PAUSADOS (solo tarifa). */
  async add(input: { url: string; name?: string; confirmAuthorized: boolean }, actor: string): Promise<{ supplier: Supplier; analysis: UrlAnalysis }> {
    const analysis = await this.analyze(input.url, input.confirmAuthorized);
    const restriction = knownRestrictionFor(new URL(input.url).hostname);
    if (restriction && analysis.compatibility.status === "unknown") analysis.compatibility = { status: restriction.status, detail: restriction.detail, checkedAt: analysis.compatibility.checkedAt };
    let supplier = await this.admin.addSupplier({ ...input, compatibility: analysis.compatibility }, actor);
    if (analysis.compatibility.status !== "compatible") supplier = await this.admin.setSupplierStatus(supplier.id, "paused", actor);
    return { supplier, analysis };
  }
}
