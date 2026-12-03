/**
 * GET /api/v1/admin/backoffice/dashboard — Métricas de Mi Taller
 */

import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { requireAdmin, respond } from "@/lib/http";

export async function GET(req: NextRequest) {
  return respond(async () => {
    await requireAdmin(req);
    const container = await getContainer();
    const metrics = await container.backoffice.getDashboardMetrics();
    return { data: metrics };
  });
}
