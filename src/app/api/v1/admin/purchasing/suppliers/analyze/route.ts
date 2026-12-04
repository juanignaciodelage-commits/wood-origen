import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

/** Body: { url, confirmAuthorized: true }. Solo analiza (no guarda nada): compatible / requiere adaptador / bloqueada. */
export async function POST(req: NextRequest) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    const body = (await readJson(req)) as { url?: string; confirmAuthorized?: boolean };
    return { data: await (await getContainer()).supplierOnboarding.analyze(String(body.url ?? ""), body.confirmAuthorized === true) };
  });
}
