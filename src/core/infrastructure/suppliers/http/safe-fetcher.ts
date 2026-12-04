/**
 * Lector HTTP seguro para webs de proveedores.
 *
 * - Solo dominios autorizados, solo https, nunca IPs internas (se comprueba la IP resuelta y cada redirección).
 * - Respeta robots.txt y Crawl-delay; límite de peticiones por dominio (mín. 1 s entre peticiones).
 * - Tiempo máximo y tamaño máximo de respuesta.
 * - Si el sitio responde con bloqueo (401/403/429) o desafío anti-bot, se lanza un error "blocked"/"rate_limited":
 *   JAMÁS se intenta eludir CAPTCHA, autenticación ni protecciones. La alternativa es importar una tarifa.
 */
import { lookup as lookupCb, type LookupAddress, type LookupOptions } from "node:dns";
import { lookup } from "node:dns/promises";
import https from "node:https";
import zlib from "node:zlib";
import { isPrivateAddress, assertAuthorizedUrl } from "../../../domain/purchasing/source-policy";
import { AppError } from "../../../domain/shared/errors";
import { SupplierAccessError, type FetchedImage, type FetchedPage, type HttpFetcher, type ImageFetcher } from "../../../application/ports/purchasing-ports";
import { ALLOW_ALL, parseRobots, type RobotsPolicy } from "./robots";

export const USER_AGENT = "WoodOrigenBot/1.0 (central de compras; uso interno de catalogo publico)";
const UA_TOKEN = "woodorigenbot";

export interface SafeFetcherOptions {
  allowedHosts: string[];
  minIntervalMs?: number;
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
  respectRobots?: boolean;
  fetchImpl?: typeof fetch;
  resolveHost?: (host: string) => Promise<string[]>;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
}

/** Resolución DNS que RECHAZA cualquier dirección privada/interna en el mismo momento de conectar. */
export function guardedLookup(hostname: string, options: LookupOptions, cb: (err: Error | null, address: string | LookupAddress[], family?: number) => void) {
  lookupCb(hostname, { ...options, all: true }, (err, addresses) => {
    const list = (addresses as unknown as LookupAddress[] | undefined) ?? [];
    if (err) return cb(err, "");
    if (list.length === 0 || list.some((a) => isPrivateAddress(a.address))) return cb(Object.assign(new Error("dirección interna"), { code: "EBLOCKED_ADDRESS" }), "");
    if (options.all) return cb(null, list);
    cb(null, list[0].address, list[0].family);
  });
}

const CHALLENGE = /<title>[^<]*(just a moment|attention required|access denied|verify you are human|verifica que eres humano|are you a robot)[^<]*<\/title>|cf-browser-verification|challenge-platform|px-captcha|g-recaptcha-response/i;

interface RawResponse {
  status: number;
  headers: Headers;
  bytes: Buffer;
  location: string | null;
}

export class SafeFetcher implements HttpFetcher, ImageFetcher {
  private robots = new Map<string, { policy: RobotsPolicy; at: number }>();
  private lastRequest = new Map<string, number>();
  private readonly o: Required<Omit<SafeFetcherOptions, "fetchImpl" | "resolveHost" | "sleep" | "now">> & Pick<SafeFetcherOptions, "fetchImpl" | "resolveHost" | "sleep" | "now">;
  requests = 0;

  constructor(opts: SafeFetcherOptions) {
    this.o = { minIntervalMs: 1000, timeoutMs: 15000, maxBytes: 3_000_000, maxRedirects: 3, respectRobots: true, ...opts };
  }

  private now() {
    return this.o.now?.() ?? Date.now();
  }
  private sleep(ms: number) {
    return this.o.sleep ? this.o.sleep(ms) : new Promise<void>((r) => setTimeout(r, ms));
  }

  private async assertPublicHost(host: string, url: string) {
    const addrs = this.o.resolveHost ? await this.o.resolveHost(host) : (await lookup(host, { all: true })).map((a) => a.address);
    if (addrs.length === 0 || addrs.some(isPrivateAddress)) throw new SupplierAccessError("unauthorized_domain", `${host} resuelve a una dirección interna: petición rechazada`, url);
  }

  private authorize(raw: string): URL {
    try {
      return assertAuthorizedUrl(raw, this.o.allowedHosts);
    } catch (e) {
      if (e instanceof AppError) throw new SupplierAccessError("unauthorized_domain", e.message, raw);
      throw e;
    }
  }

  private async throttle(host: string, minMs: number) {
    const last = this.lastRequest.get(host);
    if (last !== undefined) {
      const wait = minMs - (this.now() - last);
      if (wait > 0) await this.sleep(wait);
    }
    this.lastRequest.set(host, this.now());
  }

  private async rawGet(url: URL, minMs: number): Promise<RawResponse> {
    // Con un fetch inyectado (pruebas) se comprueba la IP antes; en producción la comprobación va DENTRO de la conexión
    // (lookup protegido), de modo que no hay hueco entre «comprobar» y «conectar» (DNS rebinding).
    if (this.o.fetchImpl) await this.assertPublicHost(url.hostname, url.toString());
    await this.throttle(url.hostname, minMs);
    this.requests++;
    const headers = {
      "User-Agent": USER_AGENT,
      Accept: "text/html,application/xhtml+xml,application/xml,application/json;q=0.9,*/*;q=0.5",
      "Accept-Language": "es-ES,es;q=0.9",
      // Pide a cachés intermedias que revaliden: así un precio cambiado no queda oculto tras una caché. No es evasión de nada.
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    };
    try {
      if (this.o.fetchImpl) return await this.viaFetch(this.o.fetchImpl, url, headers);
      return await this.viaGuardedHttps(url, headers);
    } catch (e) {
      if (e instanceof SupplierAccessError) throw e;
      const err = e as NodeJS.ErrnoException & { name?: string };
      if (err.code === "EBLOCKED_ADDRESS") throw new SupplierAccessError("unauthorized_domain", `${url.hostname} resuelve a una dirección interna: petición rechazada`, url.toString());
      const timeout = err.name === "TimeoutError" || err.name === "AbortError" || err.code === "ETIMEDOUT";
      throw new SupplierAccessError(timeout ? "timeout" : "network", timeout ? "Tiempo de espera agotado" : `Error de red: ${err.message}`, url.toString());
    }
  }

  private async viaFetch(doFetch: typeof fetch, url: URL, headers: Record<string, string>) {
    const res = await doFetch(url, { redirect: "manual", cache: "no-store", headers, signal: AbortSignal.timeout(this.o.timeoutMs) });
    const location = res.headers.get("location");
    if (res.status >= 300 && res.status < 400) return { status: res.status, headers: res.headers, bytes: Buffer.alloc(0), location };
    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > this.o.maxBytes) {
          await reader.cancel();
          throw new SupplierAccessError("http", `Respuesta demasiado grande (> ${this.o.maxBytes} bytes)`, url.toString(), res.status);
        }
        chunks.push(value);
      }
    }
    return { status: res.status, headers: res.headers, bytes: Buffer.concat(chunks), location: null };
  }

  private viaGuardedHttps(url: URL, headers: Record<string, string>): Promise<RawResponse> {
    return new Promise((resolve, reject) => {
      const req = https.request(
        {
          protocol: "https:",
          hostname: url.hostname,
          port: 443,
          path: url.pathname + url.search,
          method: "GET",
          headers: { ...headers, "Accept-Encoding": "gzip, deflate, br" },
          lookup: guardedLookup,
          timeout: this.o.timeoutMs,
        },
        (res) => {
          const h = new Headers();
          for (const [k, v] of Object.entries(res.headers)) if (v !== undefined) h.set(k, Array.isArray(v) ? v.join(", ") : v);
          const status = res.statusCode ?? 0;
          if (status >= 300 && status < 400) {
            res.resume();
            return resolve({ status, headers: h, bytes: Buffer.alloc(0), location: h.get("location") });
          }
          const enc = (h.get("content-encoding") ?? "").toLowerCase();
          const stream = enc.includes("br") ? res.pipe(zlib.createBrotliDecompress()) : enc.includes("gzip") ? res.pipe(zlib.createGunzip()) : enc.includes("deflate") ? res.pipe(zlib.createInflate()) : res;
          const chunks: Buffer[] = [];
          let size = 0;
          stream.on("data", (c: Buffer) => {
            size += c.length;
            if (size > this.o.maxBytes) {
              req.destroy();
              reject(new SupplierAccessError("http", `Respuesta demasiado grande (> ${this.o.maxBytes} bytes)`, url.toString(), status));
              return;
            }
            chunks.push(c);
          });
          stream.on("end", () => resolve({ status, headers: h, bytes: Buffer.concat(chunks), location: null }));
          stream.on("error", reject);
        },
      );
      req.on("timeout", () => req.destroy(Object.assign(new Error("timeout"), { name: "TimeoutError" })));
      req.on("error", reject);
      req.end();
    });
  }
  private async policyFor(url: URL): Promise<RobotsPolicy> {
    if (!this.o.respectRobots) return ALLOW_ALL;
    const cached = this.robots.get(url.host);
    if (cached && this.now() - cached.at < 3_600_000) return cached.policy;
    const robotsUrl = new URL("/robots.txt", url);
    let res = await this.rawGet(robotsUrl, this.o.minIntervalMs);
    if (res.status >= 300 && res.status < 400 && res.location) {
      res = await this.rawGet(this.authorize(new URL(res.location, robotsUrl).toString()), this.o.minIntervalMs);
    }
    let policy: RobotsPolicy = ALLOW_ALL;
    if (res.status >= 500) throw new SupplierAccessError("http", `robots.txt no disponible (${res.status}); se detiene por precaución`, robotsUrl.toString(), res.status);
    if (res.status === 401 || res.status === 403) throw new SupplierAccessError("robots", "robots.txt deniega el acceso", robotsUrl.toString(), res.status);
    if (res.status === 200) policy = parseRobots(res.bytes.toString("utf8"), UA_TOKEN);
    this.robots.set(url.host, { policy, at: this.now() });
    return policy;
  }

  /** Petición autorizada (dominio, robots, ritmo, redirecciones revalidadas, bloqueos). Devuelve la respuesta ya comprobada. */
  private async fetchChecked(rawUrl: string): Promise<{ target: string; res: RawResponse; contentType: string }> {
    let url = this.authorize(rawUrl);
    for (let hop = 0; hop <= this.o.maxRedirects; hop++) {
      const policy = await this.policyFor(url);
      if (!policy.isAllowed(url.pathname + url.search)) {
        throw new SupplierAccessError("robots", `robots.txt no permite ${url.pathname}`, url.toString());
      }
      const minMs = Math.max(this.o.minIntervalMs, (policy.crawlDelaySeconds ?? 0) * 1000);
      const res = await this.rawGet(url, minMs);
      if (res.status >= 300 && res.status < 400 && res.location) {
        url = this.authorize(new URL(res.location, url).toString()); // cada salto se revalida
        continue;
      }
      const target = url.toString();
      if (res.status === 429) {
        const ra = Number(res.headers.get("retry-after"));
        throw new SupplierAccessError("rate_limited", "El sitio pide reducir el ritmo de peticiones (429)", target, 429, Number.isFinite(ra) && ra > 0 ? ra : null);
      }
      if (res.status === 401 || res.status === 403) throw new SupplierAccessError("blocked", `Acceso denegado por el sitio (${res.status}). No se intenta eludir.`, target, res.status);
      if (res.status >= 400) throw new SupplierAccessError("http", `El sitio respondió ${res.status}`, target, res.status);
      return { target, res, contentType: res.headers.get("content-type") ?? "" };
    }
    throw new SupplierAccessError("http", "Demasiadas redirecciones", rawUrl);
  }

  async get(rawUrl: string): Promise<FetchedPage> {
    const { target, res, contentType } = await this.fetchChecked(rawUrl);
    const body = res.bytes.toString("utf8");
    if (CHALLENGE.test(body.slice(0, 60_000))) throw new SupplierAccessError("blocked", "El sitio muestra un desafío anti-bot/CAPTCHA. No se intenta eludir.", target, res.status);
    if (!/text\/|json|xml/i.test(contentType)) throw new SupplierAccessError("http", `Tipo de contenido no soportado: ${contentType || "desconocido"}`, target, res.status);
    return { url: target, status: res.status, contentType, body };
  }

  /** Descarga una imagen (mismas protecciones que `get`). El tamaño máximo lo fija `maxBytes` de esta instancia. */
  async getImage(rawUrl: string): Promise<FetchedImage> {
    const { target, res, contentType } = await this.fetchChecked(rawUrl);
    if (!/^image\//i.test(contentType)) throw new SupplierAccessError("http", `No es una imagen: ${contentType || "tipo desconocido"}`, target, res.status);
    return { url: target, contentType, bytes: new Uint8Array(res.bytes) };
  }
}
