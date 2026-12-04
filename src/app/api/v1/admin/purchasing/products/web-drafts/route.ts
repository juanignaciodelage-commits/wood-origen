import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

/** Copiar imágenes de proveedores es lento (ritmo limitado por cortesía): se permite hasta 5 minutos. */
export const maxDuration = 300;

/**
 * Body: { ids: string[], categoryId, familyId?, marginPct? }. Manda ofertas del catálogo de proveedores a Productos como BORRADOR
 * con imágenes, especificaciones, variantes y precio (coste interno + venta con margen si es fiable).
 * Nunca publica ni expone costes/datos del proveedor; no duplica lo ya enviado.
 */
export async function POST(req: NextRequest) {
  return respondPrivate(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as { ids?: unknown; categoryId?: unknown; familyId?: string | null; marginPct?: unknown; assumeUnit?: unknown };
    const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
    const marginPct = body.marginPct === undefined || body.marginPct === "" ? undefined : Number(body.marginPct);
    const assumeUnit = typeof body.assumeUnit === "string" && body.assumeUnit ? body.assumeUnit : null;
    const results = await (await getContainer()).materialBridge.sendOffersToProducts(ids, { categoryId: String(body.categoryId ?? ""), familyId: body.familyId ?? null, marginPct, assumeUnit }, actor);
    return { data: { results } };
  });
}
