import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/features/site/Master.module.css";
import homeStyles from "@/features/site/HomePage.module.css";

export const metadata: Metadata = {
  title: "Profesionales",
  alternates: { canonical: "/profesionales" },
};

export default function ProfessionalsPage() {
  return (
    <div className={`${styles.shell} ${homeStyles.homeShell}`}>
      <section className={`${styles.section} ${homeStyles.homeSection}`}>
        <span className={homeStyles.eyebrow}>Profesionales</span>
        <h1 className={homeStyles.pageTitle}>Carpintería exterior para tu proyecto</h1>
        <p className={homeStyles.pageLead}>Arquitectura, estudios, restaurantes, hoteles y empresas pueden plantear una solución exterior y compartir su contexto.</p>
      </section>
      <section className={`${styles.section} ${homeStyles.homeSection}`}>
        <div className={homeStyles.professionalGrid}>
          <article>
            <span>Arquitectura y colaboración</span>
            <h2>Plantea un detalle o una solución</h2>
            <p>Material, perfil, montaje o adaptación de una idea a un espacio concreto.</p>
            <Link href="/contacto?tipo=profesional&sector=arquitectura" className={styles.primary}>Compartir mi proyecto</Link>
          </article>
          <article>
            <span>Empresas y hostelería</span>
            <h2>Terrazas para trabajar y recibir</h2>
            <p>Indica el uso, el municipio y la preferencia de visita. Revisaremos el alcance contigo.</p>
            <Link href="/contacto?tipo=profesional&sector=empresa" className={styles.primary}>Solicitar una visita</Link>
          </article>
        </div>
      </section>
    </div>
  );
}
