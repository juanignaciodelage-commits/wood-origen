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
        <section style={{ paddingBlock: "clamp(48px, 6vw, 88px) 24px" }}>
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.kicker}>Visualizaciones de aplicación</span>
              <h2>La tarima en su contexto.</h2>
            </div>
          </div>
          <div className={listingStyles.applicationGrid}>
            {[
              ["Pino tratado","/images/v8/realismo/tarimas/WO-ED-04-01.webp","Patio exterior"],
              ["Iroko","/images/v8/realismo/tarimas/WO-ED-04-02.webp","Balcón"],
              ["Bambú caramelo","/images/v8/realismo/tarimas/WO-ED-04-03.webp","Jardín"],
              ["Composite","/images/v8/realismo/tarimas/WO-ED-04-04.webp","Ático"],
              ["Elondo","/images/v8/realismo/tarimas/WO-ED-04-05.webp","Piscina"],
              ["Detalle","/images/v8/realismo/detalles/WO-ED-04-14.webp","Instalación"],
            ].map(([name,image,label],index)=>(
              <article key={name} className={`${listingStyles.applicationCard} ${index < 2 ? listingStyles.applicationFeature : ""}`}>
                <Image src={image} alt={`Visualización conceptual: ${name}`} fill sizes="(max-width:700px) 50vw, 25vw" style={{objectFit:"cover"}} />
                <div style={{position:"absolute",left:12,right:12,bottom:12,color:"white",textShadow:"0 1px 12px rgba(0,0,0,.6)"}}>
                  <small style={{display:"block",fontSize:10,textTransform:"uppercase",letterSpacing:".12em"}}>{label}</small>
                  <strong style={{fontFamily:"var(--font-heading-loaded,Georgia)",fontSize:22,fontWeight:400}}>{name}</strong>
                </div>
              </article>
            ))}
          </div>
        </section>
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
