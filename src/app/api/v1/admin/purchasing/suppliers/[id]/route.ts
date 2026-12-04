import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { SUPPLIER_STATUSES, type SupplierStatus } from "@/core/domain/purchasing/entities";
import { validation } from "@/core/domain/shared/errors";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    const { id } = await params;
    const { purchasing } = await getContainer();
    return { data: { supplier: await purchasing.getSupplier(id), runs: await purchasing.listRuns(id, 10) } };
  });
}

/** Body: { status?: active|paused|archived, syncFrequency?, notes?, showImagesInAdmin?, name?, addStartUrl?, startUrls? } */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as Record<string, unknown>;
    if (body.status !== undefined && !(SUPPLIER_STATUSES as readonly string[]).includes(String(body.status))) throw validation("Estado no válido");
    const { purchasing } = await getContainer();
    const { status, ...rest } = body as { status?: SupplierStatus } & Record<string, unknown>;
    const id = (await params).id;
    if (Object.keys(rest).length) await purchasing.updateSupplier(id, rest as never, actor);
    if (status) await purchasing.setSupplierStatus(id, status, actor);
    return { data: await purchasing.getSupplier(id) };
  });
}
