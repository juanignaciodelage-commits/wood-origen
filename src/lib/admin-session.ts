import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getContainer } from "@/core/infrastructure/container";
import { ADMIN_COOKIE } from "@/lib/http";

/** Protege las páginas del panel: sin sesión válida redirige al login. */
export async function requireAdminPage(): Promise<{ subject: string }> {
  const container = await getContainer();
  const session = container.session.verify((await cookies()).get(ADMIN_COOKIE)?.value);
  if (!session) redirect("/admin/login");
  return session;
}
