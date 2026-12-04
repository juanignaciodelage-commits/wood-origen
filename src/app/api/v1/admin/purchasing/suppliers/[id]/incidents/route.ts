import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { requireAdmin, respondPrivate } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/** Historial de errores e incidencias del proveedor (bloqueos, robots, red, lectura). */
export async function GET(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).purchasing.listIncidents((await params).id) };
  });
}
