import type { NextRequest } from "next/server";
import { z } from "zod";
import { validation } from "@/core/domain/shared/errors";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, respond } from "@/lib/http";

const bodySchema = z.object({ serviceId: z.string().min(1), quantity: z.number().positive().max(100000) });

/** El navegador envía solo ID y cantidad; el importe lo calcula el backend con el precio público vigente. */
export async function POST(req: NextRequest) {
  return respond(async () => {
    const parsed = bodySchema.safeParse(await readJson(req));
    if (!parsed.success) throw validation("Parámetros inválidos", parsed.error.issues);
    const catalog = await (await getContainer()).publicContent.catalog();
    return { data: catalog.estimate(parsed.data.serviceId, parsed.data.quantity) };
  });
}
