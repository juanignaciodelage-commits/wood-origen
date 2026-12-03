/**
 * Autenticación de administrador para rutas API.
 */

import type { NextRequest } from "next/server";
import { getContainer } from "../container";

/**
 * Verifica autenticación de administrador desde la cookie de sesión.
 * Retorna información del usuario o null si no autenticado.
 */
export async function requireAdmin(req: NextRequest) {
  try {
    const container = await getContainer();
    const token = req.cookies.get("admin-session")?.value;

    const verified = container.session.verify(token);
    return verified ? { email: verified.subject } : null;
  } catch {
    return null;
  }
}

/**
 * Middleware: valida que la solicitud tenga sesión de administrador válida.
 * Retorna 401 si no autenticado.
 */
export function withAdminAuth(handler: (req: NextRequest, ctx: any) => Promise<Response>) {
  return async (req: NextRequest, ctx: any) => {
    const user = await requireAdmin(req);
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }
    return handler(req, ctx);
  };
}
