import { OrganizationJsonLd } from "@/features/site/JsonLd";
import { FALLBACK_COMPANY } from "@/features/site/fallback-company";
import { SiteFooter, SiteHeader } from "@/features/site/SiteChrome";
import styles from "@/features/site/page.module.css";
import { getCatalog } from "@/lib/public";

// Lectura en cada petición: el contenido cambia desde el admin. Con base de datos puedes quitar esta línea
// y usar ISR (export const revalidate = 60): publicar ya invalida la caché con revalidatePath.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getCatalog();
  const company = catalog.getCompany() ?? FALLBACK_COMPANY;
  return (
    <>
      <SiteHeader company={company} />
      <main className={styles.main}>{children}</main>
      <SiteFooter company={company} pages={catalog.listPages()} />
      <OrganizationJsonLd company={company} />
    </>
  );
}
