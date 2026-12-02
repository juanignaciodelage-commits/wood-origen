import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { AppError } from "@/core/domain/shared/errors";
import { getContainer } from "@/core/infrastructure/container";
import { ADMIN_COOKIE, readJson, requireAdmin, respond } from "@/lib/http";

const loginSchema = z.object({ email: z.string().min(1).max(200), password: z.string().min(1).max(200) });

export async function POST(req: NextRequest) {
  return respond(async () => {
    const parsed = loginSchema.safeParse(await readJson(req));
    if (!parsed.success) throw new AppError("validation_error", "Credenciales incompletas");
    const container = await getContainer();
    const result = await container.session.authenticate(parsed.data.email, parsed.data.password);
    if (!result) throw new AppError("unauthorized", "Email o contraseña incorrectos");
    (await cookies()).set(ADMIN_COOKIE, result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: result.maxAgeSeconds,
    });
    return { data: { ok: true } };
  });
}

export async function DELETE(req: NextRequest) {
  return respond(async () => {
    await requireAdmin(req);
    (await cookies()).delete(ADMIN_COOKIE);
    return { data: { ok: true } };
  });
}

export async function GET() {
  return respond(async () => ({ data: { subject: await requireAdmin() } }));
}
