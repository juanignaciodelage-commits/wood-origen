import type { NextRequest } from "next/server";
import { validation } from "@/core/domain/shared/errors";
import type { ContentAction } from "@/core/application/admin/content-admin-service";
import { getContainer } from "@/core/infrastructure/container";
import { parseCollection } from "@/lib/admin-params";
import { readJson, requireAdmin, respond } from "@/lib/http";

const ACTIONS: ContentAction[] = ["publish", "unpublish", "archive", "restore", "validate"];

/** POST …/{id}/{publish|unpublish|archive|restore|validate}  Body (publish): { expectedRevision } */
export async function POST(req: NextRequest, { params }: { params: Promise<{ collection: string; id: string; action: string }> }) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const { collection, id, action } = await params;
    if (!ACTIONS.includes(action as ContentAction)) throw validation("Acción desconocida");
    const body = req.headers.get("content-length") === "0" ? {} : ((await readJson(req).catch(() => ({}))) as { expectedRevision?: number });
    return { data: await (await getContainer()).contentAdmin.run(parseCollection(collection), id, action as ContentAction, actor, body.expectedRevision) };
  });
}
