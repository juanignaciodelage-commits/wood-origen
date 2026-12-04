import type { NextRequest } from "next/server";
import { validation } from "@/core/domain/shared/errors";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

/**
 * Body: { customerId, items: [{ materialId, quantity }], note? }.
 * Crea un presupuesto NUEVO en borrador en Mi Taller. Nunca modifica presupuestos existentes.
 */
export async function POST(req: NextRequest) {
  return respondPrivate(
    async () => {
      const actor = await requireAdmin(req);
      const body = (await readJson(req)) as { customerId?: string; items?: { materialId: string; quantity: string }[]; note?: string };
      if (!body.customerId || !Array.isArray(body.items)) throw validation("Indica customerId e items");
      return { data: await (await getContainer()).materialBridge.createDraftEstimate({ customerId: body.customerId, items: body.items.slice(0, 50).map((i) => ({ materialId: String(i.materialId), quantity: String(i.quantity) })), note: body.note }, actor) };
    },
    { status: 201 },
  );
}
