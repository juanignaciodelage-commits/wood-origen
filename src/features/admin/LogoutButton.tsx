"use client";

import { useRouter } from "next/navigation";
import { Button, Icon } from "@/ui/primitives";

export function LogoutButton() {
  const router = useRouter();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={async () => {
        await fetch("/api/v1/admin/session", { method: "DELETE" });
        router.replace("/admin/login");
        router.refresh();
      }}
    >
      <Icon name="logout" size={16} /> Salir
    </Button>
  );
}
