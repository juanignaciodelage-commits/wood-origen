import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { respond } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/** Sirve las imágenes subidas desde el admin. Los IDs son aleatorios y no enumerables. */
export async function GET(_req: NextRequest, { params }: Ctx) {
  return respond(async () => {
    const id = (await params).id.replace(/\.[a-z0-9]+$/i, "");
    const { asset, bytes } = await (await getContainer()).mediaAdmin.read(id);
    return new Response(Buffer.from(bytes), {
      headers: {
        "Content-Type": asset.mime,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  });
}
