import type { NextRequest } from "next/server";
import { validation } from "@/core/domain/shared/errors";
import { getContainer } from "@/core/infrastructure/container";
import { readTariffFile } from "@/core/infrastructure/suppliers/tariff-file";
import { requireAdmin, respondPrivate } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/**
 * multipart/form-data: file (.json | .csv | .xlsx), dryRun ("0" para aplicar; por defecto solo valida).
 * Alternativa cuando una web no se puede leer: se importa su tarifa al mismo formato normalizado.
 */
export async function POST(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    const actor = await requireAdmin(req);
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) throw validation("Falta el archivo");
    const rows = await readTariffFile(file.name, await file.arrayBuffer());
    const dryRun = form?.get("dryRun") !== "0";
    return { data: await (await getContainer()).purchasing.importTariff((await params).id, rows, { fileName: file.name, dryRun }, actor) };
  });
}
