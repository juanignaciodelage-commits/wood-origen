import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import heroImage from "../../../public/images/v7/WO-HOME-001.webp";
import { getCatalog, metadataFrom } from "@/lib/public";
import { visualLibrary } from "@/core/application/public/visual-library";
import { FALLBACK_COMPANY } from "@/features/site/fallback-company";
import styles from "@/features/site/Master.module.css";
import homeStyles from "@/features/site/HomePage.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const company = (await getCatalog()).getCompany() ?? FALLBACK_COMPANY;
  return {
    ...metadataFrom(company.seo, "/"),
    title: { absolute: company.seo.title || company.name },
  };
}

const solutions = [
  {
    title: "Pérgolas",
    href: "/pergolas",
    image: visualLibrary.find((item) => item.id === "WO-MAT-PER-001")?.src ?? "/images/wo-master/pergola.webp",
  },
  {
    title: "Tarimas",
    href: "/tarimas",
    image: visualLibrary.find((item) => item.id === "WO-TAR-001")?.src ?? "/images/wo-master/deck.webp",
  },
  {
    title: "Vallas y celosías",
    href: "/vallas",
    image: visualLibrary.find((item) => item.id === "WO-VAC-001")?.src ?? "/images/wo-studios/fence.webp",
  },
  {
    title: "Revestimientos",
    href: "/revestimientos",
    image: visualLibrary.find((item) => item.id === "WO-MAT-REV-001")?.src ?? "/images/wo-master/cladding.webp",
  },
  {
    title: "Mantenimiento",
    href: "/mantenimiento",
    image: visualLibrary.find((item) => item.id === "WO-MAT-MAN-001")?.src ?? "/images/wo-master/maintenance.webp",
  },
];

const materials = [
  {
    title: "Tarimas de madera",
    href: "/productos",
    image: "/images/v82/WO-ED-03-04.webp",
  },
  {
    title: "Revestimientos",
    href: "/revestimientos",
    image: "/images/v82/WO-ED-04-08.webp",
  },
  {
    title: "Celosías",
    href: "/celosias",
    image: "/images/v82/WO-ED-03-06.webp",
  },
];

const materialSelection = [
  { title: "Pino tratado", href: "/tarimas", image: "/images/v82/WO-ED-04-01.webp" },
  { title: "Iroko", href: "/tarimas", image: "/images/v82/WO-ED-04-02.webp" },
  { title: "Bambú", href: "/tarimas", image: "/images/v82/WO-ED-04-03.webp" },
  { title: "Composite", href: "/tarimas", image: "/images/v82/WO-ED-04-04.webp" },
];

export default async function HomePage() {
  return (
    <div className={`${styles.shell} ${homeStyles.homeShell}`}>
      <section className={homeStyles.hero}>
        <Image
          src={heroImage}
          alt="Visualización conceptual de una pérgola mediterránea con madera clara"
          fill
          priority
          sizes="100vw"
          className={homeStyles.heroImage}
        />
        <div className={homeStyles.heroShade} />
        <div className={homeStyles.heroCopy}>
          <span className={homeStyles.heroBrand}>WOOD ORIGEN</span>
          <h1>El origen de<br />grandes espacios.</h1>
          <p>Madera. Diseño. Construcción.</p>
          <div className={homeStyles.heroActions}>
            <Link className={homeStyles.heroPrimary} href="#soluciones">
              Descubre nuestras soluciones
            </Link>
            <Link className={homeStyles.heroSecondary} href="/productos">
              Explorar materiales
            </Link>
          </div>
        </div>
        <span className={homeStyles.imageCaption}>Visualización conceptual</span>
      </section>

      <section id="soluciones" className={homeStyles.solutions}>
        <div className={homeStyles.sectionHeading}>
          <span className={homeStyles.kicker}>Soluciones</span>
          <h2>Otra forma de vivir el exterior.</h2>
        </div>
        <div className={homeStyles.solutionGrid}>
          {solutions.map((solution, index) => (
            <Link
              key={solution.href}
              href={solution.href}
              className={`${homeStyles.solutionCard} ${homeStyles[`solutionCard${index + 1}`]}`}
            >
              <Image
                src={solution.image}
                alt=""
                fill
                sizes={index === 0 ? "(max-width:700px) 100vw, 50vw" : "(max-width:700px) 50vw, 25vw"}
              />
              <div className={homeStyles.solutionShade} />
              <div className={homeStyles.solutionTitle}>
                <h3>{solution.title}</h3>
                <span aria-hidden="true">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={homeStyles.materials}>
        <div className={homeStyles.sectionHeading}>
          <div>
            <span className={homeStyles.kicker}>Maderera digital</span>
            <h2>La materia prima de tus ideas.</h2>
          </div>
          <Link className={homeStyles.textLink} href="/productos">
            Ver la biblioteca completa
          </Link>
        </div>
        <div className={homeStyles.materialGrid}>
          {materials.map((material) => (
            <Link key={material.title} href={material.href} className={homeStyles.materialCard}>
              <div className={homeStyles.materialMedia}>
                <Image
                  src={material.image}
                  alt=""
                  fill
                  sizes="(max-width:700px) 100vw, 33vw"
                />
              </div>
              <div className={homeStyles.materialTitle}>
                <h3>{material.title}</h3>
                <span aria-hidden="true">→</span>
              </div>
            </Link>
          ))}
        </div>
        <div className={homeStyles.materialSelection}>
          {materialSelection.map((material) => (
            <Link key={material.title} href={material.href} className={homeStyles.materialSelectionCard}>
              <div className={homeStyles.materialSelectionMedia}>
                <Image src={material.image} alt={`Visualización conceptual de ${material.title}`} fill sizes="(max-width:700px) 50vw, 25vw" />
              </div>
              <div className={homeStyles.materialSelectionTitle}>
                <h3>{material.title}</h3>
                <span aria-hidden="true">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={homeStyles.inspiration}>
        <div className={homeStyles.sectionHeading}>
          <div>
            <span className={homeStyles.kicker}>Inspiración</span>
            <h2>Espacios naturales.</h2>
          </div>
          <Link className={homeStyles.textLink} href="/inspiracion">
            Explora todas las posibilidades
          </Link>
        </div>
        <div className={homeStyles.inspirationGrid}>
          <Link href="/pergolas" className={`${homeStyles.inspirationCard} ${homeStyles.inspirationMain}`}>
            <Image src="/images/v7/WO-MAT-PER-001.webp" alt="Visualización conceptual de un espacio exterior con pérgola" fill sizes="(max-width:700px) 100vw, 58vw" />
            <div className={homeStyles.inspirationLabel}>
              <span>Visualización conceptual</span>
              <h3>Pérgolas y sombra</h3>
            </div>
          </Link>
          <Link href="/revestimientos" className={homeStyles.inspirationCard}>
            <Image src="/images/v7/WO-MAT-REV-001.webp" alt="Visualización conceptual de revestimiento exterior" fill sizes="(max-width:700px) 50vw, 25vw" />
            <div className={homeStyles.inspirationLabel}>
              <span>Visualización conceptual</span>
              <h3>Revestimientos</h3>
            </div>
          </Link>
          <Link href="/vallas" className={homeStyles.inspirationCard}>
            <Image src="/images/v7/WO-VAC-001.webp" alt="Visualización conceptual de cerramiento exterior" fill sizes="(max-width:700px) 50vw, 25vw" />
            <div className={homeStyles.inspirationLabel}>
              <span>Visualización conceptual</span>
              <h3>Privacidad</h3>
            </div>
          </Link>
        </div>
      </section>

      <section className={homeStyles.craft}>
        <div className={homeStyles.craftMedia}>
          <Image
            src="/images/v7/WO-MAT-MAN-001.webp"
            alt="Visualización conceptual de mantenimiento de una tarima exterior"
            fill
            sizes="(max-width:700px) 100vw, 55vw"
          />
          <span className={homeStyles.craftImageLabel}>Visualización conceptual</span>
        </div>
        <div className={homeStyles.craftCopy}>
          <span className={homeStyles.kicker}>Nuestro oficio</span>
          <h2>Diseñamos.<br />Construimos.<br />Cuidamos.</h2>
          <p>Acompañamos cada proyecto desde la elección de la madera hasta la instalación y el mantenimiento.</p>
          <Link className={homeStyles.craftLink} href="/contacto">
            Hablar de tu proyecto
          </Link>
        </div>
      </section>

      <section className={homeStyles.finalCta}>
        <div>
          <span className={homeStyles.kicker}>Wood Origen</span>
          <h2>Construyamos algo natural.</h2>
        </div>
        <div className={homeStyles.finalActions}>
          <Link className={homeStyles.finalPrimary} href="/contacto">
            Iniciar un proyecto
          </Link>
          <span>Barcelona y Maresme</span>
        </div>
      </section>
    </div>
  );
}
