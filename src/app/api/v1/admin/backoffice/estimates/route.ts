/**
 * GET  /api/v1/admin/backoffice/estimates — Listar presupuestos
 * POST /api/v1/admin/backoffice/estimates — Crear presupuesto
 */

import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respond } from "@/lib/http";
import type { EstimateData, EstimateLineItemData } from "@/core/domain/backoffice/entities";

export async function GET(req: NextRequest) {
  return respond(async () => {
    await requireAdmin(req);
    // ListEstimates() no existe en BackofficeService. Implementar si es necesario.
    return { data: [] };
  });
}

export async function POST(req: NextRequest) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as { 
      data?: EstimateData;
      lineItems?: EstimateLineItemData[];
    };
    if (!body.data) throw new Error("Body.data is required");
    
    const container = await getContainer();
    const estimate = await container.backoffice.createEstimate(
      body.data,
      body.lineItems ?? [],
      actor
    );
    return { data: estimate };
  }, { status: 201 });
}
