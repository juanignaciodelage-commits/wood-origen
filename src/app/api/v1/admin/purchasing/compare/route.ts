import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

/** Body: { ids: string[] } → comparación de las ofertas seleccionadas (solo agrupa lo realmente comparable). */
export async function POST(req: NextRequest) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    const body = (await readJson(req)) as { ids?: string[] };
    return { data: await (await getContainer()).purchasing.compareProducts(Array.isArray(body.ids) ? body.ids.map(String) : []) };
  });
}
