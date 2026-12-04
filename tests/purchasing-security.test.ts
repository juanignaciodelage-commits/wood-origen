import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assertAuthorizedUrl } from "@/core/domain/purchasing/source-policy";
import { guardedLookup, SafeFetcher } from "@/core/infrastructure/suppliers/http/safe-fetcher";

const html = (b: string, status = 200, extra: Record<string, string> = {}) => () => new Response(b, { status, headers: { "content-type": "text/html", ...extra } });
const redirect = (to: string) => () => new Response("", { status: 302, headers: { location: to } });
const base = { allowedHosts: ["virutalia.com"], minIntervalMs: 0, sleep: async () => {}, resolveHost: async () => ["93.184.216.34"] };
const mk = (routes: Record<string, () => Response>, seen?: { init?: RequestInit }[]): typeof fetch =>
  (async (input: string | URL | Request, init?: RequestInit) => {
    seen?.push({ init });
    const r = routes[String(input)];
    return r ? r() : new Response("nf", { status: 404 });
  }) as typeof fetch;
const ROBOTS = { "https://virutalia.com/robots.txt": html("User-agent: *\nDisallow: /carrito") };

describe("URLs escritas por usuarios: formas disfrazadas de direcciones internas", () => {
  it.each([
    "https://127.0.0.1/",
    "https://2130706433/", // 127.0.0.1 en decimal
    "https://0x7f.0.0.1/", // hexadecimal
    "https://0177.0.0.1/", // octal
    "https://[::1]/",
    "https://[::ffff:7f00:1]/", // IPv4 mapeado en IPv6
    "https://localhost./",
    "https://metadata.google.internal/",
    "https://intranet/",
    "https://169.254.169.254/latest/meta-data",
  ])("rechaza %s aunque figure en la lista de dominios", (u) => {
    expect(() => assertAuthorizedUrl(u, [new URL(u).hostname])).toThrow();
  });

  it("solo el puerto 443, sin credenciales y solo https", () => {
    expect(() => assertAuthorizedUrl("https://virutalia.com:8443/", ["virutalia.com"])).toThrow(/Puerto/);
    expect(() => assertAuthorizedUrl("https://virutalia.com:22/", ["virutalia.com"])).toThrow(/Puerto/);
    expect(() => assertAuthorizedUrl("https://virutalia.com:443/x", ["virutalia.com"])).not.toThrow();
    expect(() => assertAuthorizedUrl("https://u:p@virutalia.com/", ["virutalia.com"])).toThrow();
    expect(() => assertAuthorizedUrl("ftp://virutalia.com/", ["virutalia.com"])).toThrow();
    expect(() => assertAuthorizedUrl("https://virutalia.com.evil.com/", ["virutalia.com"])).toThrow(/no autorizado/);
    expect(() => assertAuthorizedUrl("https://evilvirutalia.com/", ["virutalia.com"])).toThrow(/no autorizado/);
  });
});

describe("redirecciones", () => {
  const cases: [string, string][] = [
    ["a otro dominio", "https://evil.com/x"],
    ["a una IP interna", "https://169.254.169.254/latest"],
    ["a localhost", "https://localhost/admin"],
    ["a http (degradación)", "http://virutalia.com/x"],
    ["a otro puerto", "https://virutalia.com:8080/x"],
    ["con credenciales", "https://user:pw@virutalia.com/x"],
  ];
  it.each(cases)("se rechazan las redirecciones %s", async (_n, target) => {
    const f = new SafeFetcher({ ...base, fetchImpl: mk({ ...ROBOTS, "https://virutalia.com/r": redirect(target) }) });
    await expect(f.get("https://virutalia.com/r")).rejects.toMatchObject({ kind: "unauthorized_domain" });
  });

  it("una redirección interna dentro del mismo dominio sí se sigue, y los bucles se cortan", async () => {
    const ok = new SafeFetcher({ ...base, fetchImpl: mk({ ...ROBOTS, "https://virutalia.com/a": redirect("/b"), "https://virutalia.com/b": html("<html>ok</html>") }) });
    expect((await ok.get("https://virutalia.com/a")).body).toContain("ok");
    const loop = new SafeFetcher({ ...base, fetchImpl: mk({ ...ROBOTS, "https://virutalia.com/a": redirect("/a") }) });
    await expect(loop.get("https://virutalia.com/a")).rejects.toMatchObject({ kind: "http" });
  });

  it("un dominio permitido que resuelve a una IP privada (DNS rebinding) se rechaza en cada salto", async () => {
    let calls = 0;
    const f = new SafeFetcher({ ...base, resolveHost: async () => (++calls <= 2 ? ["93.184.216.34"] : ["10.0.0.7"]), fetchImpl: mk({ ...ROBOTS, "https://virutalia.com/a": html("ok"), "https://virutalia.com/b": html("ok") }) });
    await f.get("https://virutalia.com/a");
    await expect(f.get("https://virutalia.com/b")).rejects.toMatchObject({ kind: "unauthorized_domain" });
  });

  it("la conexión real usa una resolución DNS protegida (sin hueco entre comprobar y conectar)", async () => {
    const r = await new Promise<{ err: NodeJS.ErrnoException | null }>((resolve) => guardedLookup("localhost", {}, (err) => resolve({ err: err as NodeJS.ErrnoException | null })));
    expect(r.err?.code).toBe("EBLOCKED_ADDRESS");
  });
});

describe("caché y precios", () => {
  it("las peticiones piden revalidar (no-cache) y el fetch no usa la caché de datos de Next (no-store)", async () => {
    const seen: { init?: RequestInit }[] = [];
    const f = new SafeFetcher({ ...base, fetchImpl: mk({ ...ROBOTS, "https://virutalia.com/p": html("x") }, seen) });
    await f.get("https://virutalia.com/p");
    const init = seen[seen.length - 1].init!;
    expect(init.cache).toBe("no-store");
    expect((init.headers as Record<string, string>)["Cache-Control"]).toBe("no-cache");
  });

  it("con una caché HTTP intermedia que sirve contenido viejo, el precio nuevo se lee igualmente porque se pide revalidar", async () => {
    let price = "10,00";
    const stale = "10,00";
    // Caché simulada: sin "no-cache" en la petición devuelve la copia vieja; con él, va al origen.
    const cached = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/robots.txt")) return new Response("User-agent: *", { status: 200, headers: { "content-type": "text/plain" } });
      const revalidate = (init?.headers as Record<string, string> | undefined)?.["Cache-Control"] === "no-cache";
      return new Response(revalidate ? price : stale, { status: 200, headers: { "content-type": "text/html", "cache-control": "max-age=3600" } });
    }) as typeof fetch;
    const f = new SafeFetcher({ ...base, fetchImpl: cached });
    expect((await f.get("https://virutalia.com/p")).body).toBe("10,00");
    price = "12,50";
    expect((await f.get("https://virutalia.com/p")).body).toBe("12,50");
  });
});

describe("rutas administrativas protegidas", () => {
  const routeFiles = (dir: string): string[] => readdirSync(dir).flatMap((n) => (statSync(path.join(dir, n)).isDirectory() ? routeFiles(path.join(dir, n)) : n === "route.ts" ? [path.join(dir, n)] : []));
  const root = path.join(__dirname, "..", "src", "app", "api", "v1");

  it("todos los métodos exportados de /api/v1/admin/purchasing exigen sesión de administrador", () => {
    const files = routeFiles(path.join(root, "admin", "purchasing"));
    expect(files.length).toBeGreaterThanOrEqual(10);
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      const handlers = [...src.matchAll(/export async function (GET|POST|PATCH|PUT|DELETE)\b/g)].map((m) => m[1]);
      expect(handlers.length, file).toBeGreaterThan(0);
      const calls = [...src.matchAll(/await requireAdmin\(/g)].length;
      expect(calls, `${path.relative(root, file)} debe llamar a requireAdmin en cada método`).toBeGreaterThanOrEqual(handlers.length);
    }
  });

  it("el cron exige CRON_SECRET (comparación de tiempo constante) o sesión de administrador", () => {
    const src = readFileSync(path.join(root, "cron", "purchasing-sync", "route.ts"), "utf8");
    expect(src).toContain("timingSafeEqual");
    expect(src).toContain("process.env.CRON_SECRET");
    expect(src).toContain("await requireAdmin(");
    expect(src).toMatch(/if \(!secret\) return false/); // sin secreto configurado, el cron queda desactivado
  });

  it("ninguna ruta administrativa usa el helper antiguo que no espera la promesa (requireAdmin sin await)", () => {
    for (const file of routeFiles(path.join(root, "admin"))) {
      const src = readFileSync(file, "utf8");
      const bad = [...src.matchAll(/(?<!await )requireAdmin\(req\)/g)].length;
      expect(bad, path.relative(root, file)).toBe(0);
    }
  });
});
