import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

export async function GET(req: NextRequest) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).purchasing.listSuppliers({ includeArchived: req.nextUrl.searchParams.get("includeArchived") === "1" }) };
  });
}

/**
 * Body: { url, name?, confirmAuthorized: true }. Analiza la web y, si procede, da de alta el proveedor.
 * Los bloqueados o que requieren adaptador se crean PAUSADOS (solo tarifa). La respuesta indica la compatibilidad.
 */
export async function POST(req: NextRequest) {
  return respondPrivate(
    async () => {
      const actor = await requireAdmin(req);
      const body = (await readJson(req)) as { url?: string; name?: string; confirmAuthorized?: boolean };
      return { data: await (await getContainer()).supplierOnboarding.add({ url: String(body.url ?? ""), name: body.name, confirmAuthorized: body.confirmAuthorized === true }, actor) };
    },
    { status: 201 },
  );
}
