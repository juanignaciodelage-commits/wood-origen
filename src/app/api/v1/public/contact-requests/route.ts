import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { clientKey, readJson, respond } from "@/lib/http";

export async function POST(req: NextRequest) {
  return respond(
    async () => ({ data: await (await getContainer()).submitRequest.submit(await readJson(req), clientKey(req), "contact") }),
    { status: 201 },
  );
}
