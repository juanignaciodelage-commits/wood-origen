import type { NextRequest } from "next/server";
import { validation } from "@/core/domain/shared/errors";
import { getContainer } from "@/core/infrastructure/container";
import { parseCollection } from "@/lib/admin-params";
import { readJson, requireAdmin, respond } from "@/lib/http";

type Ctx = { params: Promise<{ collection: string; id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    await requireAdmin(req);
    const { collection, id } = await params;
    return { data: await (await getContainer()).contentAdmin.get(parseCollection(collection), id) };
  });
}

/** Guardar borrador. Body: { expectedRevision: number, data: {...} } → 409 revision_conflict si está desactualizado. */
export async function PUT(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const { collection, id } = await params;
    const body = (await readJson(req)) as { expectedRevision?: unknown; data?: unknown };
    if (typeof body.expectedRevision !== "number") throw validation("expectedRevision es obligatorio");
    const record = await (await getContainer()).contentAdmin.saveDraft(parseCollection(collection), id, body.data, body.expectedRevision, actor);
    return { data: record };
  });
}
