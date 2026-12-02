import type { Metadata } from "next";
import { LoginForm } from "@/features/admin/LoginForm";

export const metadata: Metadata = { title: "Acceso · Admin", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div data-theme="admin">
      <LoginForm />
    </div>
  );
}
