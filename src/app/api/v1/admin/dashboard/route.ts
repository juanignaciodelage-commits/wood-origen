import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { requireAdmin, respond } from "@/lib/http";

export async function GET(req: NextRequest) {
  return respond(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).dashboard.summary() };
  });
}
