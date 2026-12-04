/**
 * Política de fuentes: qué URLs puede pedir el sistema.
 * Función pura (sin DNS): la comprobación de IPs resueltas la hace el SafeFetcher en infraestructura.
 */
import { AppError } from "../shared/errors";

const PRIVATE_V4: [number, number][] = [
  [0x00000000, 0x00ffffff], // 0.0.0.0/8
  [0x0a000000, 0x0affffff], // 10/8
  [0x64400000, 0x647fffff], // 100.64/10 (CGNAT)
  [0x7f000000, 0x7fffffff], // 127/8
  [0xa9fe0000, 0xa9feffff], // 169.254/16 (metadatos cloud)
  [0xac100000, 0xac1fffff], // 172.16/12
  [0xc0a80000, 0xc0a8ffff], // 192.168/16
  [0xe0000000, 0xffffffff], // multicast y reservadas
];

export function isPrivateIPv4(ip: string): boolean {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (!m) return false;
  const n = ((+m[1] << 24) | (+m[2] << 16) | (+m[3] << 8) | +m[4]) >>> 0;
  return PRIVATE_V4.some(([a, b]) => n >= a && n <= b);
}

export function isPrivateIPv6(ip: string): boolean {
  const s = ip.toLowerCase().replace(/^\[|\]$/g, "");
  if (!s.includes(":")) return false;
  if (s === "::" || s === "::1") return true;
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(s);
  if (mapped) return isPrivateIPv4(mapped[1]);
  return /^(fc|fd|fe[89ab])/.test(s) || s.startsWith("::ffff:");
}

/** Cualquier IP (v4/v6) privada, local o reservada. */
export function isPrivateAddress(ip: string): boolean {
  return isPrivateIPv4(ip) || isPrivateIPv6(ip);
}

const isIpLiteral = (h: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(":");

export function isInternalHostname(host: string): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  return h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal") || !h.includes(".") || isIpLiteral(h);
}

/** Normaliza una lista de hosts autorizados (minúsculas, sin puerto ni protocolo). */
export function normalizeHosts(hosts: string[]): string[] {
  return [...new Set(hosts.map((h) => h.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "")).filter(Boolean))];
}

/**
 * Valida que una URL sea https (o http solo si se permite), apunte a un dominio autorizado y no a una dirección interna.
 * Devuelve la URL parseada.
 */
export function assertAuthorizedUrl(raw: string | URL, allowedHosts: string[], opts: { allowHttp?: boolean } = {}): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new AppError("validation_error", `URL no válida: ${String(raw)}`);
  }
  if (url.protocol !== "https:" && !(opts.allowHttp && url.protocol === "http:")) {
    throw new AppError("forbidden", "Solo se permiten URLs https");
  }
  if (url.username || url.password) throw new AppError("forbidden", "URL con credenciales no permitida");
  if (url.port && url.port !== "443" && !(opts.allowHttp && url.port === "80")) throw new AppError("forbidden", "Puerto no permitido (solo 443)");
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (isInternalHostname(host)) throw new AppError("forbidden", "Dirección interna no permitida");
  const allowed = normalizeHosts(allowedHosts);
  if (!allowed.includes(host)) throw new AppError("forbidden", `Dominio no autorizado: ${host}`);
  return url;
}

/** Hosts autorizados para una URL de proveedor nueva: el dominio y su variante www. */
export function hostsForUrl(raw: string): string[] {
  const url = new URL(raw);
  const host = url.hostname.toLowerCase();
  if (isInternalHostname(host)) throw new AppError("forbidden", "Dirección interna no permitida");
  const bare = host.replace(/^www\./, "");
  return [bare, `www.${bare}`];
}
