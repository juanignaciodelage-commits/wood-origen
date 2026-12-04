import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/ui/primitives";
import { LogoutButton } from "./LogoutButton";
import styles from "./admin.module.css";

const NAV: { label: string; items: { href: string; label: string; icon: IconName }[] }[] = [
  {
    label: "General",
    items: [
      { href: "/admin", label: "Panel", icon: "home" },
      { href: "/admin/company", label: "Empresa y portada", icon: "edit" },
    ],
  },
  {
    label: "Contenido",
    items: [
      { href: "/admin/products", label: "Productos", icon: "layers" },
      { href: "/admin/categories", label: "Categorías", icon: "layers" },
      { href: "/admin/services", label: "Servicios", icon: "tools" },
      { href: "/admin/projects", label: "Proyectos", icon: "image" },
      { href: "/admin/faqs", label: "Preguntas frecuentes", icon: "chat" },
      { href: "/admin/pages", label: "Páginas", icon: "edit" },
      { href: "/admin/media", label: "Imágenes", icon: "upload" },
    ],
  },
  { label: "Gestión", items: [{ href: "/admin/requests", label: "Solicitudes", icon: "inbox" }] },
  {
    label: "Compras",
    items: [
      { href: "/admin/purchasing", label: "Proveedores", icon: "tools" },
      { href: "/admin/purchasing/materials", label: "Materiales", icon: "layers" },
    ],
  },
];

export function AdminShell({ newRequests, children }: { newRequests: number; children: ReactNode }) {
  return (
    <div data-theme="admin" className={styles.shell}>
      <aside className={styles.side}>
        <div className={styles.logo}>
          Wood Origen<small>Panel de administración</small>
        </div>
        {NAV.map((group) => (
          <nav key={group.label} className={styles.navGroup} aria-label={group.label}>
            <span className={styles.navLabel}>{group.label}</span>
            {group.items.map((item) => (
              <Link key={item.href} href={item.href} className={styles.navLink}>
                <Icon name={item.icon} size={18} /> {item.label}
                {item.href === "/admin/requests" && newRequests > 0 && <span className={styles.badge}>{newRequests}</span>}
              </Link>
            ))}
          </nav>
        ))}
        <div className={styles.spacer} />
        <Link href="/" target="_blank" className={styles.navLink}>
          <Icon name="external" size={18} /> Ver web
        </Link>
        <div style={{ color: "#fff" }}>
          <LogoutButton />
        </div>
      </aside>
      <div className={styles.main}>{children}</div>
    </div>
  );
}
