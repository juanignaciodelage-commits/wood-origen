import type { NextRequest } from "next/server";
import { REQUEST_STATUSES, REQUEST_TYPES, type RequestStatus, type RequestType } from "@/core/domain/requests";
import { getContainer } from "@/core/infrastructure/container";
import { requireAdmin, respond } from "@/lib/http";

export async function GET(req: NextRequest) {
  return respond(async () => {
    await requireAdmin(req);
    const sp = req.nextUrl.searchParams;
    const status = sp.get("status");
    const type = sp.get("type");
    return {
      data: await (await getContainer()).requestsAdmin.list({
        status: (REQUEST_STATUSES as readonly string[]).includes(status ?? "") ? (status as RequestStatus) : undefined,
        type: (REQUEST_TYPES as readonly string[]).includes(type ?? "") ? (type as RequestType) : undefined,
      }),
    };
  });
}
