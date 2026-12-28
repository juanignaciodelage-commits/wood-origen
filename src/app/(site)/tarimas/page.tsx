import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/ui/primitives";
import { ProductListing } from "@/features/site/ProductListing";
import listingStyles from "@/features/site/listing.module.css";
import styles from "@/features/site/HomePage.module.css";
import { getCatalog, orNotFound } from "@/lib/public";
import { parseProductQuery } from "@/lib/product-query";

export const metadata: Metadata = {
  title: "Tarimas",
  alternates: { canonical: "/tarimas" },
};

export default async function TarimasPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const search = await searchParams;
  const query = parseProductQuery(search);
  const catalog = await getCatalog();
  const category = orNotFound(() => catalog.getCategory("cat_tarimas")).item;
  const families = catalog.listFamiliesByCategory(category.id);
  const result = catalog.listProducts({ ...query, category: category.id });

  return (
    <main className={styles.homeShell}>
      <section className={styles.hero} style={{ height: "clamp(520px, 62svh, 680px)" }}>
        <Image
          src="/images/v7/WO-TAR-001.webp"
          alt="Visualización conceptual de una tarima junto a una piscina de jardín"
          fill
          priority
          sizes="100vw"
          className={styles.heroImage}
        />
        <div className={styles.heroShade} />
        <div className={styles.heroCopy}>
          <span className={styles.heroBrand}>TARIMAS</span>
          <h1>La superficie que transforma el exterior.</h1>
          <p>Maderas naturales, tratadas y composite.</p>
        </div>
        <span className={styles.imageCaption}>Visualización conceptual</span>
      </section>

      <Container>
        <section style={{ paddingBlock: "clamp(48px, 6vw, 88px)" }}>
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.kicker}>Familias de tarima</span>
              <h2>Elige la madera y explora sus formatos.</h2>
            </div>
            <Link className={styles.textLink} href="/productos">Ver todos los materiales</Link>
          </div>
          <nav className={listingStyles.catalogNav} aria-label="Familias de tarimas">
            <Link href="/tarimas" className={!query.family ? listingStyles.familyActive : undefined}>Todas</Link>
            {families.map((family) => (
              <Link
                key={family.id}
                href={`/tarimas?family=${encodeURIComponent(family.slug)}`}
                className={query.family === family.slug ? listingStyles.familyActive : undefined}
              >
                {family.name}
              </Link>
            ))}
          </nav>
          <ProductListing
            result={result}
            basePath="/tarimas"
            search={search}
            q={query.q ?? ""}
            allowViewSwitch
          />
        </section>
      </Container>
    </main>
  );
}
