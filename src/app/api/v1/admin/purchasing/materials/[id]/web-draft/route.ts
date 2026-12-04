import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Body: { categoryId, familyId? }. Crea un BORRADOR de producto web desde un material aprobado.
 * Nunca publica ni expone costes: el proveedor va solo en campos internos.
 */
export async function POST(req: NextRequest, { params }: Ctx) {
  return respondPrivate(
    async () => {
      const actor = await requireAdmin(req);
      const body = (await readJson(req)) as { categoryId?: string; familyId?: string | null };
      return { data: await (await getContainer()).materialBridge.createWebDraft((await params).id, { categoryId: String(body.categoryId ?? ""), familyId: body.familyId ?? null }, actor) };
    },
    { status: 201 },
  );
}
