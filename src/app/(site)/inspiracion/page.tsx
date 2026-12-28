import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getCatalog } from "@/lib/public";
import styles from "@/features/site/Master.module.css";
import homeStyles from "@/features/site/HomePage.module.css";

export const metadata: Metadata = {
  title: "Inspiración",
  alternates: { canonical: "/inspiracion" },
};

export default async function InspirationPage() {
  const catalog = await getCatalog();
  const projects = catalog.listProjects();
  const ideas = [
    { title: "Sombra junto a casa", text: "Pérgola adosada, tránsito de interior a exterior y cubierta seleccionada.", href: "/pergolas?modelo=adosada", image: "/images/wo-pergolas/concept.webp" },
    { title: "Privacidad entre terrazas", text: "Lamas, celosías y puertas en una composición hecha a medida.", href: "/vallas", image: "/images/wo-studios/fence.webp" },
    { title: "Recuperar una tarima", text: "Puesta a punto, restauración y protección de una terraza existente.", href: "/mantenimiento", image: "/images/wo-master/restore.webp" },
  ];

  return (
    <div className={`${styles.shell} ${homeStyles.homeShell}`}>
      <section className={`${styles.section} ${homeStyles.homeSection}`}>
        <span className={homeStyles.eyebrow}>Inspiración</span>
        <h1 className={homeStyles.pageTitle}>Ideas para vivir el exterior</h1>
        <p className={homeStyles.pageLead}>Explora decisiones de sombra, privacidad y cuidado de la madera. Las recreaciones se presentan como ideas, no como obras realizadas.</p>
      </section>
      <section className={`${styles.section} ${homeStyles.homeSection}`}>
        <div className={homeStyles.inspirationGrid}>
          {ideas.map((idea) => (
            <Link key={idea.title} href={idea.href} className={homeStyles.inspirationCard}>
              <div className={homeStyles.inspirationCardMedia}>
                <Image src={idea.image} alt="" fill sizes="(max-width:700px) 100vw, 33vw" />
                <span>Recreación IA</span>
              </div>
              <div className={homeStyles.inspirationCardBody}>
                <h2>{idea.title}</h2>
                <p>{idea.text}</p>
                <span>Quiero algo parecido →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      {projects.length > 0 && (
        <section className={`${styles.section} ${homeStyles.homeSection}`}>
          <span className={homeStyles.eyebrow}>Proyectos</span>
          <h2 className={homeStyles.sectionTitle}>Proyectos realizados o documentados</h2>
          <div className={homeStyles.featuredGrid}>
            {projects.filter((project) => project.image).map((project) => (
              <Link key={project.id} href={`/proyectos/${project.slug}`} className={homeStyles.featuredCard}>
                <div className={homeStyles.featuredMedia}>
                  {project.image && <Image src={project.image.url} alt={project.image.alt || project.name} fill sizes="(max-width:700px) 100vw, 33vw" />}
                </div>
                <div className={homeStyles.featuredBody}>
                  <span>{project.conceptual ? "Idea conceptual" : "Proyecto"}</span>
                  <h3>{project.name}</h3>
                  <p>{project.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
