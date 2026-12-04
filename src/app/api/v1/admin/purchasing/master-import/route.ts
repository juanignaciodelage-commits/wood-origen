import type { NextRequest } from "next/server";
import { validation } from "@/core/domain/shared/errors";
import { getContainer } from "@/core/infrastructure/container";
import { readWorkbook } from "@/core/infrastructure/suppliers/tariff-file";
import { requireAdmin, respondPrivate } from "@/lib/http";

/**
 * multipart/form-data: file (.xlsx/.xlsm), dryRun ("0" para aplicar; por defecto SOLO vista previa), includeCaptures ("1"),
 * supplierMap (JSON opcional: {"slug-del-excel": "id-de-proveedor-existente" | "new"}).
 * Importa el Excel maestro: primero inspecciona hojas y columnas y devuelve la vista previa; no escribe nada salvo dryRun=0.
 */
export async function POST(req: NextRequest) {
  return respondPrivate(async () => {
    const actor = await requireAdmin(req);
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) throw validation("Falta el archivo .xlsx / .xlsm");
    const sheets = await readWorkbook(file.name, await file.arrayBuffer());
    const dryRun = form?.get("dryRun") !== "0";
    let supplierMap: Record<string, string> | undefined;
    const rawMap = form?.get("supplierMap");
    if (typeof rawMap === "string" && rawMap) {
      try {
        const parsed: unknown = JSON.parse(rawMap);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || Object.values(parsed).some((v) => typeof v !== "string")) throw new Error();
        supplierMap = parsed as Record<string, string>;
      } catch {
        throw validation("supplierMap no es válido");
      }
    }
    return { data: await (await getContainer()).masterImport.run(sheets, file.name, { dryRun, includeCaptures: form?.get("includeCaptures") === "1", supplierMap }, actor) };
  });
}
