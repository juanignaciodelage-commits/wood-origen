/**
 * GET    /api/v1/admin/backoffice/payments/[id] — Obtener pago
 * POST   /api/v1/admin/backoffice/payments/[id]/confirm — Confirmar pago
 */

import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { requireAdmin, respond } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    await requireAdmin(req);
    const id = (await params).id;
    const container = await getContainer();
    const payment = await container.backoffice.getPayment(id);
    return { data: payment };
  });
}
