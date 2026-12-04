import { cookies } from "next/headers";
import { getContainer } from "@/core/infrastructure/container";
import { isAppError } from "@/core/domain/shared/errors";
import { ADMIN_COOKIE } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const container = await getContainer();
    const cookieStore = await cookies();
    const session = container.session.verify(cookieStore.get(ADMIN_COOKIE)?.value);
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { action, collection, productIds } = body;

    if (!action || !collection || !Array.isArray(productIds)) {
      return Response.json(
        { error: "Missing required fields: action, collection, productIds" },
        { status: 400 }
      );
    }

    const admin = container.contentAdmin;
    const results: Record<string, { success: boolean; error?: string }> = {};

    for (const productId of productIds) {
      try {
        const record = await admin.get(collection, productId);

        if (action === "publish") {
          await admin.publish(collection, productId, record.revision, session.subject);
          results[productId] = { success: true };
        } else if (action === "unpublish") {
          await admin.unpublish(collection, productId, session.subject);
          results[productId] = { success: true };
        } else if (action === "archive") {
          await admin.archive(collection, productId, session.subject);
          results[productId] = { success: true };
        } else {
          results[productId] = { success: false, error: "Unknown action" };
        }
      } catch (error) {
        const details = isAppError(error) && Array.isArray(error.details) ? (error.details as { message?: string }[]).map((d) => d.message).filter(Boolean) : [];
        const message = isAppError(error) ? [error.message, ...details].join(": ") : String(error);
        results[productId] = { success: false, error: message };
      }
    }

    const successful = Object.values(results).filter((r) => r.success).length;
    return Response.json({ successful, total: productIds.length, results });
  } catch (error) {
    console.error("Bulk action error:", error);
    const message = isAppError(error) ? error.message : "Internal error";
    return Response.json({ error: message }, { status: 500 });
  }
}
