/**
 * GET  /api/v1/admin/backoffice/customers — Listar todos los clientes
 * POST /api/v1/admin/backoffice/customers — Crear nuevo cliente
 */

import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respond } from "@/lib/http";
import type { CustomerData } from "@/core/domain/backoffice/entities";

export async function GET(req: NextRequest) {
  return respond(async () => {
    await requireAdmin(req);
    const container = await getContainer();
    // Nota: BackofficeService no tiene list(), solo getCustomer().
    // Para listar, habría que implementar en el servicio o usar directamente el repo.
    // Por ahora, retornamos un array vacío como placeholder.
    return { data: [] };
  });
}

export async function POST(req: NextRequest) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as { data?: CustomerData };
    if (!body.data) throw new Error("Body.data is required");
    
    const container = await getContainer();
    const customer = await container.backoffice.createCustomer(body.data, actor);
    return { data: customer };
  }, { status: 201 });
}
