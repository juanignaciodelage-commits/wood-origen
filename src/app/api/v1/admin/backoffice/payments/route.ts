/**
 * POST /api/v1/admin/backoffice/payments — Registrar pago
 */

import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respond } from "@/lib/http";
import type { PaymentInputData } from "@/core/domain/backoffice/entities";

export async function POST(req: NextRequest) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as { data?: PaymentInputData };
    if (!body.data) throw new Error("Body.data is required");
    
    const container = await getContainer();
    const payment = await container.backoffice.recordPayment(body.data, actor);
    return { data: payment };
  }, { status: 201 });
}
