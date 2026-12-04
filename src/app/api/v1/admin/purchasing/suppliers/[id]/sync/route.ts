import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

// Una invocación procesa un lote dentro de este límite; si queda trabajo se reanuda con otra llamada.
export const maxDuration = 60;

type Ctx = { params: Promise<{ id: string }> };

/** Tiempo de trabajo de una invocación (ms). Configurable para probar la reanudación; por defecto 50 s (cabe en 60 s). */
const budget = () => Math.min(Math.max(Number(process.env.PURCHASING_SYNC_BUDGET_MS) || 50_000, 3_000), 55_000);

/**
 * Body: { mode?: "sync"|"discover", categoryIds?: string[], useSelected?: boolean, onlyUrl?: string, resume?: boolean }
 *  - mode "discover": descubre categorías (vista previa) sin extraer productos.
 *  - categoryIds: sincroniza solo esas categorías (individual o en conjunto).
 *  - useSelected: sincroniza las categorías seleccionadas.
 *  - sin nada: proveedor completo («Actualizar catálogo»).
 */
export async function POST(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req).catch(() => ({}))) as { mode?: string; categoryIds?: string[]; useSelected?: boolean; onlyUrl?: string; resume?: boolean };
    const { purchasingSync, purchasing } = await getContainer();
    const { id } = await params;
    const outcome = await purchasingSync.run(id, {
      trigger: "manual",
      mode: body.mode === "discover" ? "discover" : "sync",
      maxMs: budget(),
      resume: body.resume !== false,
      onlyUrls: body.onlyUrl ? [body.onlyUrl] : undefined,
      categoryIds: Array.isArray(body.categoryIds) ? body.categoryIds.map(String).slice(0, 300) : undefined,
      useSelectedCategories: body.useSelected === true,
    });
    await purchasing.recordSync(actor, id, outcome.run.id, outcome.run.status);
    return { data: { run: outcome.run, resumable: outcome.resumable } };
  });
}
