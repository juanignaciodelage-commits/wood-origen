import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

/**
 * Body: { ids: string[], categoryId, familyId? }. Manda ofertas del catálogo de proveedores a Productos como BORRADOR.
 * Nunca publica ni expone precios/datos del proveedor; no duplica lo ya enviado.
 */
export async function POST(req: NextRequest) {
  return respondPrivate(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as { ids?: unknown; categoryId?: unknown; familyId?: string | null };
    const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
    const results = await (await getContainer()).materialBridge.sendOffersToProducts(ids, { categoryId: String(body.categoryId ?? ""), familyId: body.familyId ?? null }, actor);
    return { data: { results } };
  });
}
