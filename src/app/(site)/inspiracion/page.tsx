import type { Metadata } from "next";
import { visualFamilies, visualLibrary } from "@/core/application/public/visual-library";
import { VisualGallery } from "@/features/site/VisualGallery";
import styles from "@/features/site/VisualPage.module.css";

export const metadata: Metadata = {
  title: "Inspiración",
  alternates: { canonical: "/inspiracion" },
};

export default async function InspirationPage() {
  return (
    <main className={styles.page}>
      <section className={styles.header}>
        <span>Inspiración</span>
        <h1>Imagina las posibilidades de la madera.</h1>
        <p>
          Explora ambientes y propuestas de diseño. Algunas imágenes son referencias visuales o
          recreaciones conceptuales creadas para ayudarte a imaginar tu próximo proyecto.
        </p>
      </section>
      <VisualGallery families={visualFamilies} resources={visualLibrary} />
    </main>
  );
}
