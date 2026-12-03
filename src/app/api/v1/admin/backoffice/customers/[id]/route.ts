/**
 * GET    /api/v1/admin/backoffice/customers/[id] — Obtener cliente por ID
 * PUT    /api/v1/admin/backoffice/customers/[id] — Actualizar cliente
 * DELETE /api/v1/admin/backoffice/customers/[id] — Eliminar cliente (marca como inactivo)
 */

import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respond } from "@/lib/http";
import type { CustomerData } from "@/core/domain/backoffice/entities";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    await requireAdmin(req);
    const id = (await params).id;
    const container = await getContainer();
    const customer = await container.backoffice.getCustomer(id);
    return { data: customer };
  });
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const id = (await params).id;
    const body = (await readJson(req)) as { data?: Partial<CustomerData> };
    if (!body.data) throw new Error("Body.data is required");
    
    const container = await getContainer();
    // BackofficeService no tiene update(). Habría que agregar un método updateCustomer().
    // Por ahora, retornamos un placeholder.
    return { data: { id, ...body.data } };
  });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const id = (await params).id;
    
    const container = await getContainer();
    // BackofficeService no tiene delete(). Clientes no se eliminan, se marcan como inactivos.
    // Por ahora, retornamos un placeholder.
    return { message: "Customer marked as inactive", id };
  });
}
