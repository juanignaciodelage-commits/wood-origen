import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { AppError } from "@/core/domain/shared/errors";
import { requireAdmin, respondPrivate } from "@/lib/http";

// Cada invocación procesa un lote y deja el cursor guardado; la siguiente reanuda.
export const maxDuration = 60;
export const dynamic = "force-dynamic";

function validCronSecret(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false; // sin CRON_SECRET configurado, el cron queda desactivado (solo sesión de admin)
  const given = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  return given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

/**
 * Vercel Cron llama con GET y `Authorization: Bearer $CRON_SECRET`.
 * Un administrador con sesión también puede lanzarlo a mano. Sincroniza SOLO los proveedores a los que les toca
 * (frecuencia configurada) o que tienen una ejecución pausada pendiente de reanudar.
 */
export async function GET(req: NextRequest) {
  return respondPrivate(async () => {
    if (!validCronSecret(req)) {
      try {
        await requireAdmin(req);
      } catch {
        throw new AppError("unauthorized", "Se requiere CRON_SECRET válido o sesión de administrador");
      }
    }
    const { purchasing, purchasingSync } = await getContainer();
    await purchasing.ensureRegistered();
    // Tiempo de trabajo por invocación (ms). Configurable para probar la reanudación; por defecto 50 s (cabe en 60 s).
    const maxMs = Math.min(Math.max(Number(process.env.PURCHASING_SYNC_BUDGET_MS) || 50_000, 3_500), 55_000);
    const outcomes = await purchasingSync.runDue({ maxMs });
    return {
      data: outcomes.map((o) => ({ supplierId: o.run.supplierId, runId: o.run.id, status: o.run.status, resumable: o.resumable, stats: o.run.stats })),
    };
  });
}
