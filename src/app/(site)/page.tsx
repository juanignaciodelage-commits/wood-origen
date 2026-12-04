import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getCatalog, metadataFrom } from "@/lib/public";
import { FALLBACK_COMPANY } from "@/features/site/fallback-company";
import { HomeClientIntro } from "@/features/site/HomeClientIntro";
import styles from "@/features/site/Master.module.css";
import homeStyles from "@/features/site/HomePage.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const company = (await getCatalog()).getCompany() ?? FALLBACK_COMPANY;
  return {
    ...metadataFrom(company.seo, "/"),
    title: { absolute: company.seo.title || company.name },
  };
}

export default async function HomePage() {
  const catalog = await getCatalog();
  const company = catalog.getCompany() ?? FALLBACK_COMPANY;
  const categories = catalog.listCategories();
  const result = catalog.listProducts({ pageSize: 6 });
  const projects = catalog.featuredProjects(6).filter((p) => !p.conceptual);
  const products = result.items;

  return (
    <>
      <HomeClientIntro />
      <div className={styles.shell}>
        
        {/* SECCIÓN A: PORTADA */}
        <section className={styles.section}>
          <div className={styles.hero}>
            <div className={styles.heroCopy}>
              <h1>Tu proyecto empieza en la madera.</h1>
              <p>Materiales, carpintería e instalación a medida.</p>
              <p className={styles.subtitle}>Desde una pequeña reparación hasta la transformación de tu espacio.</p>
              <div className={styles.actions}>
                <Link className={styles.primary} href="/categorias">
                  Explorar materiales →
                </Link>
                <Link className={styles.secondary} href="/contacto">
                  Solicitar una visita
                </Link>
              </div>
            </div>
            <div className={styles.heroMedia}>
              {company.hero.image && (
                <Image
                  src={company.hero.image.url}
                  alt="Proyecto residencial en madera"
                  fill
                  className={styles.image}
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              )}
              <span className={styles.imageCaption}>Proyecto residencial</span>
            </div>
          </div>
        </section>

        {/* SECCIÓN B: CATEGORÍAS COMERCIALES */}
        <section className={styles.section}>
          <h2 className={homeStyles.sectionTitle}>Nuestras soluciones</h2>
          <p className={homeStyles.sectionDesc}>Acceso rápido a materiales, productos y servicios</p>
          <div className={homeStyles.categoriesGrid}>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categorias/${cat.slug}`}
                className={homeStyles.categoryCard}
              >
                <span className={homeStyles.categoryIcon}>📦</span>
                <h3>{cat.name}</h3>
              </Link>
            ))}
            <Link href="/mantenimiento" className={homeStyles.categoryCard}>
              <span className={homeStyles.categoryIcon}>🛡️</span>
              <h3>Protección y mantenimiento</h3>
            </Link>
          </div>
        </section>

        {/* SECCIÓN C: MATERIALES DESTACADOS */}
        <section className={styles.section}>
          <h2 className={homeStyles.sectionTitle}>Materiales publicados</h2>
          <p className={homeStyles.sectionDesc}>Especies, acabados y complementos disponibles</p>
          <div className={homeStyles.productsGrid}>
            {products.map((product) => (
              <Link key={product.id} href={`/productos/${product.slug}`}>
                <div className={homeStyles.productCard}>
                  {product.image && (
                    <div className={homeStyles.productImage}>
                      <Image
                        src={product.image.url}
                        alt={product.image.alt}
                        fill
                        className={styles.image}
                        sizes="(max-width: 768px) 50vw, 33vw"
                      />
                    </div>
                  )}
                  <div className={homeStyles.productInfo}>
                    <h3>{product.name}</h3>
                    {product.category && <p className={homeStyles.family}>{product.category.name}</p>}
                    <button className={homeStyles.link}>Ver ficha →</button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className={homeStyles.sectionCta}>
            <Link href="/productos" className={styles.primary}>
              Ver catálogo completo →
            </Link>
          </div>
        </section>

        {/* SECCIÓN D: ¿QUÉ NECESITAS HACER? */}
        <section className={styles.section}>
          <h2 className={homeStyles.sectionTitle}>¿Qué necesitas hacer?</h2>
          <p className={homeStyles.sectionDesc}>Encuentra la solución que se ajusta a tu proyecto</p>
          <div className={homeStyles.needsGrid}>
            <Link href="/categorias/tarimas" className={homeStyles.needCard}>
              <h3>Instalar una tarima</h3>
              <span>Explorar →</span>
            </Link>
            <Link href="/categorias/revestimientos" className={homeStyles.needCard}>
              <h3>Renovar una terraza</h3>
              <span>Ver opciones →</span>
            </Link>
            <Link href="/categorias/vallas" className={homeStyles.needCard}>
              <h3>Reparar una valla</h3>
              <span>Consultar →</span>
            </Link>
            <Link href="/mantenimiento" className={homeStyles.needCard}>
              <h3>Recuperar madera deteriorada</h3>
              <span>Solicitar →</span>
            </Link>
            <Link href="/categorias/celosias" className={homeStyles.needCard}>
              <h3>Ganar privacidad</h3>
              <span>Diseñar →</span>
            </Link>
            <Link href="/categorias/pergolas" className={homeStyles.needCard}>
              <h3>Construir una pérgola</h3>
              <span>Configurar →</span>
            </Link>
            <Link href="/categorias/revestimientos" className={homeStyles.needCard}>
              <h3>Revestir una pared</h3>
              <span>Explorar →</span>
            </Link>
            <Link href="/mantenimiento" className={homeStyles.needCard}>
              <h3>Realizar una pequeña reparación</h3>
              <span>Contactar →</span>
            </Link>
          </div>
        </section>

        {/* SECCIÓN E: MATERIALES + INSTALACIÓN (PROPUESTA DIFERENCIAL) */}
        <section className={styles.section}>
          <h2 className={homeStyles.sectionTitle}>Nuestro proceso</h2>
          <p className={homeStyles.sectionDesc}>Material → Complementos → Asesoramiento → Medición → Presupuesto</p>
          <div className={homeStyles.flowSteps}>
            <div className={homeStyles.step}>
              <span className={homeStyles.stepNumber}>01</span>
              <h3>Encontrar el material</h3>
              <p>Explora nuestro catálogo de especies, acabados y complementos disponibles.</p>
            </div>
            <div className={homeStyles.step}>
              <span className={homeStyles.stepNumber}>02</span>
              <h3>Seleccionar cantidades</h3>
              <p>Configura tu proyecto con las medidas y complementos que necesitas.</p>
            </div>
            <div className={homeStyles.step}>
              <span className={homeStyles.stepNumber}>03</span>
              <h3>Elegir complementos</h3>
              <p>Accesorios, herrajes, acabados y protecciones específicas.</p>
            </div>
            <div className={homeStyles.step}>
              <span className={homeStyles.stepNumber}>04</span>
              <h3>Solicitar asesoramiento</h3>
              <p>Contacta con nuestros especialistas para revisar tu selección.</p>
            </div>
            <div className={homeStyles.step}>
              <span className={homeStyles.stepNumber}>05</span>
              <h3>Visita de medición</h3>
              <p>Verificamos el espacio y adaptamos la propuesta a tu realidad.</p>
            </div>
            <div className={homeStyles.step}>
              <span className={homeStyles.stepNumber}>06</span>
              <h3>Presupuesto personalizado</h3>
              <p>Recibe una propuesta completa de materiales e instalación.</p>
            </div>
          </div>
        </section>

        {/* SECCIÓN F: MANTENIMIENTO Y REPARACIÓN */}
        <section className={styles.section}>
          <h2 className={homeStyles.sectionTitle}>Mantenimiento y reparación</h2>
          <p className={homeStyles.sectionDesc}>Preservar y recuperar la belleza de la madera</p>
          <div className={homeStyles.maintenanceCards}>
            <div className={homeStyles.mainCard}>
              <h3>Limpieza y protección</h3>
              <p>Limpieza profesional y aplicación de protectores para madera exterior.</p>
              <Link href="/mantenimiento" className={homeStyles.link}>Solicitar →</Link>
            </div>
            <div className={homeStyles.mainCard}>
              <h3>Lijado y acabado</h3>
              <p>Restauración de superficies dañadas y reaplicación de acabados.</p>
              <Link href="/mantenimiento" className={homeStyles.link}>Consultar →</Link>
            </div>
            <div className={homeStyles.mainCard}>
              <h3>Reparaciones puntuales</h3>
              <p>Sustitución de piezas, refuerzos estructurales y pequeñas reparaciones.</p>
              <Link href="/mantenimiento" className={homeStyles.link}>Contactar →</Link>
            </div>
            <div className={homeStyles.mainCard}>
              <h3>Restauración especializada</h3>
              <p>Recuperación completa de estructuras y muebles en madera.</p>
              <Link href="/mantenimiento" className={homeStyles.link}>Consultar →</Link>
            </div>
          </div>
        </section>

        {/* SECCIÓN G: CONFIGURADORES */}
        <section className={styles.section}>
          <h2 className={homeStyles.sectionTitle}>Configura tu proyecto</h2>
          <p className={homeStyles.sectionDesc}>Visualiza y personaliza tus soluciones en madera</p>
          <div className={homeStyles.configuratorsGrid}>
            <Link href="/categorias/pergolas" className={homeStyles.configuratorCard}>
              <h3>Pérgolas</h3>
              <p>Configura dimensiones, modelos y acabados</p>
              <span>Acceder →</span>
            </Link>
            <Link href="/categorias/vallas" className={homeStyles.configuratorCard}>
              <h3>Vallas y cerramientos</h3>
              <p>Diseña cercados y privacidad</p>
              <span>Acceder →</span>
            </Link>
            <Link href="/categorias/celosias" className={homeStyles.configuratorCard}>
              <h3>Celosías</h3>
              <p>Paneles decorativos y funcionales</p>
              <span>Acceder →</span>
            </Link>
          </div>
        </section>

        {/* SECCIÓN H: TRABAJOS REALIZADOS */}
        {projects.length > 0 && (
          <section className={styles.section}>
            <h2 className={homeStyles.sectionTitle}>Trabajos realizados</h2>
            <p className={homeStyles.sectionDesc}>Proyectos reales en Barcelona y Maresme</p>
            <div className={homeStyles.projectsGrid}>
              {projects.map((project) => (
                <div key={project.id} className={homeStyles.projectCard}>
                  {project.image && (
                    <div className={homeStyles.projectImage}>
                      <Image
                        src={project.image.url}
                        alt={project.image.alt}
                        fill
                        className={styles.image}
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                  )}
                  <div className={homeStyles.projectInfo}>
                    <h3>{project.name}</h3>
                    <p>{project.summary}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className={homeStyles.sectionCta}>
              <Link href="/proyectos" className={styles.primary}>
                Ver más proyectos →
              </Link>
            </div>
          </section>
        )}

        {/* SECCIÓN I: IDENTIDAD Y EVOLUCIÓN */}
        <section className={styles.section}>
          <h2 className={homeStyles.sectionTitle}>Del oficio a la construcción</h2>
          <p className={homeStyles.sectionDesc}>
            Respetamos el conocimiento artesanal y exploramos nuevas posibilidades mediante el diseño y la tecnología.
          </p>
          <div className={homeStyles.identityPoints}>
            <div className={homeStyles.point}>
              <h4>Madera como materia prima</h4>
              <p>Seleccionamos especies, estudiamos vetas y texturas, comprendemos el material desde su origen.</p>
            </div>
            <div className={homeStyles.point}>
              <h4>Oficio artesanal</h4>
              <p>Ensambles, herramientas manuales, técnicas tradicionales integradas con maquinaria de precisión.</p>
            </div>
            <div className={homeStyles.point}>
              <h4>Planos y diseño técnico</h4>
              <p>Despieces, acotaciones, visualizaciones 3D y planificación detallada de cada proyecto.</p>
            </div>
            <div className={homeStyles.point}>
              <h4>Precisión e innovación</h4>
              <p>Mecanizados de precisión, acabados impecables y evolución tecnológica constante.</p>
            </div>
          </div>
        </section>

        {/* SECCIÓN J: CTA FINAL */}
        <section className={styles.section}>
          <div className={homeStyles.finalCta}>
            <h2>Hablemos de tu próximo proyecto</h2>
            <p>Desde Barcelona y Maresme. Asesoramiento, suministro e instalación profesional en madera.</p>
            <div className={styles.actions}>
              <Link href="/contacto" className={styles.primary}>
                Solicitar presupuesto →
              </Link>
              <Link href="/contacto" className={styles.secondary}>
                Solicitar visita
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
