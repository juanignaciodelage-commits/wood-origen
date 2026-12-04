import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { requireAdmin, respondPrivate } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/** ?quantity=2 → línea de presupuesto sugerida (solo con material aprobado, seleccionado y con precio de venta/unidad). */
export async function GET(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).materialBridge.buildQuoteLine((await params).id, req.nextUrl.searchParams.get("quantity") ?? "1") };
  });
}
