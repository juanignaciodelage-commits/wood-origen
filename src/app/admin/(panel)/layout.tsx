import type { Metadata } from "next";
import { AdminShell } from "@/features/admin/AdminShell";
import { getContainer } from "@/core/infrastructure/container";
import { requireAdminPage } from "@/lib/admin-session";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  const summary = await (await getContainer()).dashboard.summary();
  return <AdminShell newRequests={summary.requests.new}>{children}</AdminShell>;
}
