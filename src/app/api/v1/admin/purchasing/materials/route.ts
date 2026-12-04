import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

export async function GET(req: NextRequest) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).purchasing.listMaterials() };
  });
}

/** Body: { name, category?, unit?, notes?, fromProductId? }. Crea un material PENDIENTE DE APROBACIÓN (sin SKU). */
export async function POST(req: NextRequest) {
  return respondPrivate(
    async () => {
      const actor = await requireAdmin(req);
      const body = (await readJson(req)) as { name?: string; category?: string | null; unit?: string | null; notes?: string; fromProductId?: string };
      return { data: await (await getContainer()).purchasing.createMaterial({ ...body, name: String(body.name ?? "") }, actor) };
    },
    { status: 201 },
  );
}
