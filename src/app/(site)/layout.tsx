import { OrganizationJsonLd } from "@/features/site/JsonLd";
import { FALLBACK_COMPANY } from "@/features/site/fallback-company";
import { SiteFooter, SiteHeader } from "@/features/site/SiteChrome";
import styles from "@/features/site/page.module.css";
import { getCatalog } from "@/lib/public";
import publicStyles from "@/features/site/PublicSystem.module.css";

// Lectura en cada petición: el contenido cambia desde el admin. Con base de datos puedes quitar esta línea
// y usar ISR (export const revalidate = 60): publicar ya invalida la caché con revalidatePath.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getCatalog();
  const company = catalog.getCompany() ?? FALLBACK_COMPANY;
  const categories = catalog.listCategories();
  return (
    <div className={publicStyles.publicSite}>
      <SiteHeader company={company} categories={categories} />
      <main className={styles.main}>{children}</main>
      <SiteFooter company={company} pages={catalog.listPages()} categories={categories} />
      <OrganizationJsonLd company={company} />
    </div>
  );
}
