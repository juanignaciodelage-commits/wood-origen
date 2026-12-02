import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respond } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as { alt?: string };
    return { data: await (await getContainer()).mediaAdmin.updateAlt((await params).id, String(body.alt ?? ""), actor) };
  });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    await (await getContainer()).mediaAdmin.remove((await params).id, actor);
    return { data: { ok: true } };
  });
}
