import Image from "next/image";
import Link from "next/link";
import styles from "./HomeEditorSections.module.css";

export function OriginSection() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionContent}>
        <div className={styles.sectionHeader}>
          <span className={styles.kicker}>El Origen</span>
          <h2>La madera como materia prima</h2>
          <p>
            Nuestro proceso comienza con la selección minuciosa de especies, vetas
            y texturas. Entendemos cómo cada tipo de madera responde a la luz, a la
            humedad y al tiempo.
          </p>
        </div>

        <div className={styles.gridThree}>
          <div className={styles.card}>
            <div className={styles.cardImage}>
              <Image
                src="/images/wo-master/deck.webp"
                alt="Especies de madera natural"
                fill
                unoptimized
              />
            </div>
            <h3>Especies naturales</h3>
            <p>Maderas de origen sostenible con características propias.</p>
          </div>

          <div className={styles.card}>
            <div className={styles.cardImage}>
              <Image
                src="/images/wo-master/restore.webp"
                alt="Acabados y tratamientos"
                fill
                unoptimized
              />
            </div>
            <h3>Acabados</h3>
            <p>Protección y personalización mediante tratamientos técnicos.</p>
          </div>

          <div className={styles.card}>
            <div className={styles.cardImage}>
              <Image
                src="/images/wo-master/pergola.webp"
                alt="Composite y maderas tratadas"
                fill
                unoptimized
              />
            </div>
            <h3>Composite y tratadas</h3>
            <p>Alternativas duraderas para aplicaciones exigentes.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CraftSection() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionContent}>
        <div className={styles.sectionHeader}>
          <span className={styles.kicker}>El Oficio</span>
          <h2>Carpintería, técnica y precisión</h2>
          <p>
            Herramientas tradicionales y mecanizado moderno convergen en nuestro
            taller. Cada pieza es diseñada con precisión técnica y ejecutada con el
            rigor del oficio artesanal.
          </p>
        </div>

        <div className={styles.craftGrid}>
          <div className={styles.craftCard}>
            <div className={styles.craftIcon}>✕</div>
            <h3>Ensambles</h3>
            <p>Técnicas tradicionales de unión sin clavos ni tornillos.</p>
          </div>

          <div className={styles.craftCard}>
            <div className={styles.craftIcon}>⚙</div>
            <h3>Mecanizado</h3>
            <p>Fresado de precisión para perfiles y formas complejas.</p>
          </div>

          <div className={styles.craftCard}>
            <div className={styles.craftIcon}>◻</div>
            <h3>Acabado</h3>
            <p>Lienzo de precisión y aplicación de protectores.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DesignSection() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionContent}>
        <div className={styles.sectionHeader}>
          <span className={styles.kicker}>Del Plano a la Madera</span>
          <h2>Diseño técnico y visualización</h2>
          <p>
            Transformamos ideas en realidad mediante planificación detallada,
            despieces precisos y visualizaciones tridimensionales que anticipan
            cada aspecto del proyecto.
          </p>
        </div>

        <div className={styles.designShowcase}>
          <div className={styles.designImage}>
            <Image
              src="/images/wo-master/pergola.webp"
              alt="Visualización técnica 3D"
              fill
              unoptimized
            />
          </div>
          <div className={styles.designInfo}>
            <h3>Herramientas de configuración</h3>
            <p>
              Accede a nuestros configuradores para explorar opciones de
              personalización, dimensiones y complementos en tiempo real.
            </p>
            <ul className={styles.designFeatures}>
              <li>Configurador de pérgolas y estructuras</li>
              <li>Visualización de acabados en 3D</li>
              <li>Calculadora de materiales</li>
              <li>Generación de despieces técnicos</li>
            </ul>
            <Link href="/categorias/pergolas" className={styles.designLink}>
              Explorar configuradores →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SolutionsEditorialSection({
  categories,
}: {
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string;
  }>;
}) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionContent}>
        <div className={styles.sectionHeader}>
          <span className={styles.kicker}>Nuestras Soluciones</span>
          <h2>Familias de productos especializados</h2>
          <p>
            Cada familia de producto responde a necesidades constructivas
            específicas, con sistemas, accesorios y acabados adaptados.
          </p>
        </div>

        <div className={styles.editorialGrid}>
          {/* Tarimas - Grande */}
          {categories.find((c) => c.slug === "tarimas") && (
            <Link
              href="/categorias/tarimas"
              className={`${styles.editorialItem} ${styles.editorialLarge}`}
            >
              <div className={styles.editorialImage}>
                <Image
                  src="/images/wo-master/deck.webp"
                  alt="Tarimas"
                  fill
                  unoptimized
                />
              </div>
              <div className={styles.editorialOverlay}>
                <h3>Tarimas</h3>
                <p>
                  Madera natural, tratada y composite para terrazas, jardines y
                  piscinas.
                </p>
              </div>
            </Link>
          )}

          {/* Revestimientos - Grande */}
          {categories.find((c) => c.slug === "revestimientos") && (
            <Link
              href="/categorias/revestimientos"
              className={`${styles.editorialItem} ${styles.editorialLarge}`}
            >
              <div className={styles.editorialImage}>
                <Image
                  src="/images/wo-master/cladding.webp"
                  alt="Revestimientos"
                  fill
                  unoptimized
                />
              </div>
              <div className={styles.editorialOverlay}>
                <h3>Revestimientos</h3>
                <p>Fachadas y muros exteriores con carácter y durabilidad.</p>
              </div>
            </Link>
          )}

          {/* Pérgolas - Mediano */}
          {categories.find((c) => c.slug === "pergolas") && (
            <Link
              href="/categorias/pergolas"
              className={`${styles.editorialItem} ${styles.editorialMedium}`}
            >
              <div className={styles.editorialImage}>
                <Image
                  src="/images/wo-master/pergola.webp"
                  alt="Pérgolas"
                  fill
                  unoptimized
                />
              </div>
              <div className={styles.editorialOverlay}>
                <h3>Pérgolas</h3>
                <p>Estructuras personalizadas para tu exterior.</p>
              </div>
            </Link>
          )}

          {/* Vallas - Mediano */}
          {categories.find((c) => c.slug === "vallas-y-cerramientos") && (
            <Link
              href="/categorias/vallas-y-cerramientos"
              className={`${styles.editorialItem} ${styles.editorialMedium}`}
            >
              <div className={styles.editorialImage}>
                <Image
                  src="/images/wo-master/valla.webp"
                  alt="Vallas y cerramientos"
                  fill
                  unoptimized
                />
              </div>
              <div className={styles.editorialOverlay}>
                <h3>Vallas</h3>
                <p>Privacidad y diseño en tus límites.</p>
              </div>
            </Link>
          )}

          {/* Celosías - Pequeño */}
          {categories.find((c) => c.slug === "celosias") && (
            <Link
              href="/categorias/celosias"
              className={`${styles.editorialItem} ${styles.editorialSmall}`}
            >
              <div className={styles.editorialImage}>
                <Image
                  src="/images/wo-master/celosia.webp"
                  alt="Celosías"
                  fill
                  unoptimized
                />
              </div>
              <div className={styles.editorialOverlay}>
                <h3>Celosías</h3>
                <p>Paneles decorativos.</p>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export function MaterialsLibrarySection() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionContent}>
        <div className={styles.sectionHeader}>
          <span className={styles.kicker}>Biblioteca de Materiales</span>
          <h2>Especies, acabados y aplicaciones</h2>
          <p>
            Explora nuestro catálogo de maderas y complementos disponibles,
            con descripciones técnicas y sugerencias de uso.
          </p>
        </div>

        <div className={styles.materialsGrid}>
          <Link href="/productos" className={styles.materialCard}>
            <div className={styles.materialIcon}>🌲</div>
            <h3>Especies naturales</h3>
            <p>Maderas con grano y carácter únicos.</p>
          </Link>

          <Link href="/productos" className={styles.materialCard}>
            <div className={styles.materialIcon}>🛡</div>
            <h3>Tratamientos</h3>
            <p>Protección y durabilidad en entornos exigentes.</p>
          </Link>

          <Link href="/productos" className={styles.materialCard}>
            <div className={styles.materialIcon}>♻</div>
            <h3>Composite</h3>
            <p>Alternativas sostenibles y sin mantenimiento.</p>
          </Link>

          <Link href="/productos" className={styles.materialCard}>
            <div className={styles.materialIcon}>⚙</div>
            <h3>Accesorios</h3>
            <p>Tornillería, fijaciones y complementos técnicos.</p>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function MaintenanceSection() {
  return (
    <section className={styles.section} style={{ background: "#faf6ee" }}>
      <div className={styles.sectionContent}>
        <div className={styles.maintenanceInner}>
          <div className={styles.maintenanceImage}>
            <Image
              src="/images/wo-master/restore.webp"
              alt="Mantenimiento y restauración"
              fill
              unoptimized
            />
          </div>
          <div className={styles.maintenanceContent}>
            <span className={styles.kicker}>Mantenimiento</span>
            <h2>Recuperar antes de sustituir</h2>
            <p>
              Valoramos el estado de tu madera y buscamos la solución adecuada:
              limpieza profesional, lijado, protección, reparación o renovación
              completa.
            </p>
            <div className={styles.maintenanceServices}>
              <div>
                <strong>Diagnóstico</strong>
                <span>Evaluación del estado y propuesta de intervención.</span>
              </div>
              <div>
                <strong>Limpieza</strong>
                <span>Remoción de polvo, algas y oxidación.</span>
              </div>
              <div>
                <strong>Protección</strong>
                <span>Aplicación de aceites y tratamientos específicos.</span>
              </div>
              <div>
                <strong>Reparación</strong>
                <span>Sustitución de piezas dañadas y refuerzos.</span>
              </div>
            </div>
            <Link href="/mantenimiento" className={styles.primary}>
              Ver servicios de mantenimiento →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProjectsSection({
  projects,
}: {
  projects: Array<{
    id: string;
    name: string;
    slug: string;
    summary: string;
    image?: { url: string; alt: string } | null;
  }>;
}) {
  if (projects.length === 0) return null;

  return (
    <section className={styles.section}>
      <div className={styles.sectionContent}>
        <div className={styles.sectionHeader}>
          <span className={styles.kicker}>Proyectos Realizados</span>
          <h2>Trabajos en madera</h2>
          <p>
            Galería de proyectos completados, desde pequeñas intervenciones hasta
            estructuras complejas.
          </p>
        </div>

        <div className={styles.projectsGrid}>
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/proyectos/${project.slug}`}
              className={styles.projectCard}
            >
              {project.image && (
                <div className={styles.projectImage}>
                  <Image
                    src={project.image.url}
                    alt={project.image.alt || project.name}
                    fill
                    unoptimized
                  />
                </div>
              )}
              <div className={styles.projectInfo}>
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className={styles.projectsFooter}>
          <Link href="/proyectos" className={styles.secondary}>
            Ver todos los proyectos →
          </Link>
        </div>
      </div>
    </section>
  );
}

export function PhilosophySection() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionContent}>
        <div className={styles.philosophyInner}>
          <div className={styles.philosophyContent}>
            <span className={styles.kicker}>Nuestra Filosofía</span>
            <h2>Respeto por el material, precisión en la ejecución</h2>
            <p>
              WOOD ORIGEN nace del respeto profundo por la madera como material
              vivo. Combinamos conocimiento tradicional del oficio con precisión
              técnica moderna, buscando soluciones duraderas y atemporales.
            </p>
            <ul className={styles.philosophyPoints}>
              <li>Selección cuidadosa de materias primas sostenibles</li>
              <li>Dominio del oficio artesanal y herramientas modernas</li>
              <li>Diseño funcional, sin artificio</li>
              <li>Compromiso con la durabilidad y el mantenimiento</li>
              <li>Evolución tecnológica al servicio del carpintero</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
