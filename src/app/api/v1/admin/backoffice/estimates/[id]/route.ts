/**
 * GET    /api/v1/admin/backoffice/estimates/[id] — Obtener presupuesto
 * PUT    /api/v1/admin/backoffice/estimates/[id] — Actualizar presupuesto
 * POST   /api/v1/admin/backoffice/estimates/[id]/accept — Aceptar presupuesto
 */

import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respond } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    await requireAdmin(req);
    const id = (await params).id;
    const container = await getContainer();
    const estimate = await container.backoffice.getEstimate(id);
    return { data: estimate };
  });
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const id = (await params).id;
    const body = (await readJson(req)) as { data?: unknown };
    
    // BackofficeService no tiene updateEstimate(). Placeholder.
    return { data: { id, message: "Update not implemented yet" } };
  });
}
