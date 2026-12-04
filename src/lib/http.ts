import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { AppError, isAppError } from "@/core/domain/shared/errors";
import { getContainer } from "@/core/infrastructure/container";
import type { PublicCatalog } from "@/core/application/public/public-catalog";

export const ADMIN_COOKIE = "wo_admin";

/** Envoltorio de rutas: errores estables `{ error: { code, message, details } }`. */
export async function respond(run: () => Promise<unknown | Response>, init?: ResponseInit): Promise<Response> {
  try {
    const result = await run();
    if (result instanceof Response) return result;
    return NextResponse.json(result, init);
  } catch (e) {
    if (isAppError(e)) {
      return NextResponse.json({ error: { code: e.code, message: e.message, details: e.details } }, { status: e.status });
    }
    console.error("[api]", e);
    return NextResponse.json({ error: { code: "internal_error", message: "Error interno" } }, { status: 500 });
  }
}

/** Como `respond`, pero marcando la respuesta como privada: nunca en caché del navegador, de la CDN ni de intermediarios. */
export async function respondPrivate(run: () => Promise<unknown | Response>, init?: ResponseInit): Promise<Response> {
  const res = await respond(run, init);
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
const PUBLIC_CACHE = { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" };

/** GET público: lee el catálogo publicado y responde con caché corta. */
export function publicGet<P = Record<string, never>>(
  fn: (catalog: PublicCatalog, ctx: { params: P; url: URL }) => unknown,
) {
  return (req: NextRequest, ctx: { params: Promise<P> }) =>
    respond(async () => {
      const container = await getContainer();
      const catalog = await container.publicContent.catalog();
      return NextResponse.json(fn(catalog, { params: await ctx.params, url: req.nextUrl }), { headers: PUBLIC_CACHE });
    });
}

/** Envuelve `{ item, matchedBy }` en el formato de respuesta de detalle. */
export function detail<T extends { slug?: string }>(r: { item: T; matchedBy: string }) {
  return { data: r.item, meta: { matchedBy: r.matchedBy, canonicalSlug: r.item.slug ?? null } };
}

export function clientKey(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

/** Exige sesión de administrador y devuelve el actor. */
export async function requireAdmin(req?: NextRequest): Promise<string> {
  const container = await getContainer();
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const session = container.session.verify(token);
  if (!session) throw new AppError("unauthorized", "Sesión de administrador requerida");
  // Defensa CSRF adicional para métodos que modifican datos.
  if (req && !["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) throw new AppError("forbidden", "Origen no permitido");
  }
  return session.subject;
}

export async function readJson(req: NextRequest): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new AppError("validation_error", "JSON inválido");
  }
}
