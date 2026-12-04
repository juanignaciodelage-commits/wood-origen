import type { SyncRun } from "@/core/domain/purchasing/entities";
import { api } from "../utils";

export interface RunResult {
  ok: boolean;
  run?: SyncRun;
  error?: string;
}

/**
 * Lanza una sincronización/descubrimiento y la CONTINÚA mientras quede trabajo (cada llamada procesa un lote dentro del
 * límite de tiempo del servidor y deja el cursor guardado). Se puede cerrar la pestaña: otra llamada la reanuda.
 */
export async function runUntilDone(supplierId: string, body: Record<string, unknown>, onProgress?: (run: SyncRun) => void, maxCalls = 80): Promise<RunResult> {
  let resume = false;
  let last: SyncRun | undefined;
  for (let i = 0; i < maxCalls; i++) {
    const res = await api<{ run: SyncRun; resumable: boolean }>(`/api/v1/admin/purchasing/suppliers/${supplierId}/sync`, { method: "POST", json: { ...body, resume } });
    if (!res.ok || !res.data) return { ok: false, run: last, error: res.error?.message ?? "No se pudo ejecutar" };
    last = res.data.run;
    onProgress?.(last);
    if (!res.data.resumable) return { ok: true, run: last };
    resume = true;
  }
  return { ok: true, run: last, error: "Sigue en curso: vuelve a pulsar para reanudar." };
}
