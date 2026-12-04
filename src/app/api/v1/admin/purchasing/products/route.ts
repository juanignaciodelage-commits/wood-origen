import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { parseProductQuery } from "@/features/admin/purchasing/query";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

/** Catálogo con búsqueda, filtros, orden, agrupación y paginación (ver features/admin/purchasing/query.ts). */
export async function GET(req: NextRequest) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).purchasing.listProducts(parseProductQuery(req.nextUrl.searchParams)) };
  });
}

/** Body: { ids: string[], patch: { favorite?, selectedForQuotes? } } — acción en lote. */
export async function PATCH(req: NextRequest) {
  return respondPrivate(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as { ids?: string[]; patch?: { favorite?: boolean; selectedForQuotes?: boolean } };
    const updated = await (await getContainer()).purchasing.bulkUpdateProducts(Array.isArray(body.ids) ? body.ids.map(String) : [], body.patch ?? {}, actor);
    return { data: { updated } };
  });
}
