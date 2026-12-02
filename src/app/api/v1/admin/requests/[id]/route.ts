import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respond } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).requestsAdmin.get((await params).id) };
  });
}

/** Body: { status?, internalNotes? } */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as { status?: string; internalNotes?: string };
    return { data: await (await getContainer()).requestsAdmin.update((await params).id, body, actor) };
  });
}
