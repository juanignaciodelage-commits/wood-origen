import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { parseCollection } from "@/lib/admin-params";
import { readJson, requireAdmin, respond } from "@/lib/http";

type Ctx = { params: Promise<{ collection: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    await requireAdmin(req);
    const collection = parseCollection((await params).collection);
    return { data: await (await getContainer()).contentAdmin.list(collection) };
  });
}

/** Crea un borrador. Body: { data: {...campos de la entidad} } */
export async function POST(req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const collection = parseCollection((await params).collection);
    const body = (await readJson(req)) as { data?: unknown };
    return { data: await (await getContainer()).contentAdmin.create(collection, body.data, actor) };
  }, { status: 201 });
}
