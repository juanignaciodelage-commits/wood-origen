import type { NextRequest } from "next/server";
import { validation } from "@/core/domain/shared/errors";
import { getContainer } from "@/core/infrastructure/container";
import { requireAdmin, respond } from "@/lib/http";

export async function GET(req: NextRequest) {
  return respond(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).mediaAdmin.list() };
  });
}

/** multipart/form-data: file (obligatorio), alt (opcional). */
export async function POST(req: NextRequest) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) throw validation("Falta el archivo");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const asset = await (await getContainer()).mediaAdmin.upload(
      { bytes, originalName: file.name, alt: String(form?.get("alt") ?? "") },
      actor,
    );
    return { data: { ...asset, url: `/media/${asset.id}` } };
  }, { status: 201 });
}
