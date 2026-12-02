import { getContainer } from "@/core/infrastructure/container";
import { respond, requireAdmin } from "@/lib/http";
import type { NextRequest } from "next/server";

/** Opciones de relaciones (id + etiqueta) para los selectores del CMS. */
export async function GET(req: NextRequest) {
  return respond(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).contentAdmin.relationOptions() };
  });
}
