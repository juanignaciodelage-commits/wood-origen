import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).purchasing.getProductDetail((await params).id) };
  });
}

/**
 * Body (todo opcional): { favorite, selectedForQuotes, approvedForWeb, canonicalMaterialId (string|null),
 * professionalCost ({amount,currency?,priceUnit?,taxIncluded?,note?} | null),
 * confirmPricing ({priceUnit?, taxIncluded?, priceVerified?, note?}) }
 */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    const actor = await requireAdmin(req);
    const { id } = await params;
    const { purchasing } = await getContainer();
    const body = (await readJson(req)) as Record<string, unknown>;
    if ("canonicalMaterialId" in body) await purchasing.linkProduct(id, (body.canonicalMaterialId as string | null) ?? null, actor);
    if ("professionalCost" in body) await purchasing.setProfessionalCost(id, body.professionalCost as never, actor);
    if (body.confirmPricing && typeof body.confirmPricing === "object") await purchasing.confirmOfferPricing(id, body.confirmPricing as never, actor);
    const flags = {
      favorite: typeof body.favorite === "boolean" ? body.favorite : undefined,
      selectedForQuotes: typeof body.selectedForQuotes === "boolean" ? body.selectedForQuotes : undefined,
      approvedForWeb: typeof body.approvedForWeb === "boolean" ? body.approvedForWeb : undefined,
    };
    if (Object.values(flags).some((v) => v !== undefined)) await purchasing.updateProduct(id, flags, actor);
    return { data: await purchasing.getProductDetail(id) };
  });
}
