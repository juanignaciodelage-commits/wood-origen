import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { parseProductQuery } from "@/features/admin/purchasing/query";
import { requireAdmin, respond } from "@/lib/http";

/** Descarga JSON versionado (mismos filtros que el catálogo). Uso interno: incluye coste profesional confirmado. */
export async function GET(req: NextRequest) {
  return respond(async () => {
    await requireAdmin(req);
    const data = await (await getContainer()).purchasing.exportJson(parseProductQuery(req.nextUrl.searchParams));
    const stamp = new Date().toISOString().slice(0, 10);
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="central-compras-${stamp}.json"`,
        "Cache-Control": "private, no-store",
      },
    });
  });
}
