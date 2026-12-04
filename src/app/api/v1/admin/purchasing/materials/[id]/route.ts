import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/** Comparación de ofertas equivalentes vinculadas a este material. */
export async function GET(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).purchasing.compareOffers((await params).id) };
  });
}

/**
 * Body: { name?, category?, unit?, notes?, salePrice?, preferredOfferId? }
 *   o { approve: true }  (aprueba el material)
 *   o { flags: { favorite?, selectedForQuotes? } }
 *   o { approveSku: { woSku, fcReference? } }
 */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    const actor = await requireAdmin(req);
    const { id } = await params;
    const { purchasing } = await getContainer();
    const body = (await readJson(req)) as { approve?: boolean; flags?: { favorite?: boolean; selectedForQuotes?: boolean }; approveSku?: { woSku: string; fcReference?: string | null } } & Record<string, unknown>;
    const { approve, flags, approveSku, ...patch } = body;
    if (Object.keys(patch).length) await purchasing.updateMaterial(id, patch, actor);
    if (approve) await purchasing.approveMaterial(id, actor);
    if (approveSku) await purchasing.approveSku(id, approveSku, actor);
    if (flags) await purchasing.setMaterialFlags(id, flags, actor);
    return { data: await purchasing.compareOffers(id) };
  });
}
