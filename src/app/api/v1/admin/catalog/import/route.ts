/**
 * POST /api/v1/admin/catalog/import
 * Importa productos desde JSON. Requiere sesión de administrador.
 * Por defecto en modo dry-run (validación sin guardar).
 */

import { getContainer } from "@/core/infrastructure/container";
import { validation } from "@/core/domain/shared/errors";
import { NextRequest } from "next/server";
import { readJson, requireAdmin, respond } from "@/lib/http";

export async function POST(req: NextRequest) {
  return respond(async () => {
    // Corregido: la versión anterior no esperaba la promesa de autenticación (siempre "truthy") y usaba otro nombre de cookie, así que cualquiera podía llamar a esta ruta.
    await requireAdmin(req);
    const container = await getContainer();
    const body = (await readJson(req)) as { products?: unknown; dryRun?: boolean; mode?: "upsert" | "skip_existing" };
    const { products, dryRun = true, mode = "upsert" } = body;

    if (!products || typeof products !== "object") throw validation("Invalid products object");
    return container.catalogAdmin.importProducts(products as never, { dryRun, mode });
  });
}
