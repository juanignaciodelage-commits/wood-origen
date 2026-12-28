import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import heroImage from "../../../public/images/wo-master/wood-origen-portada.webp";
import { getCatalog, metadataFrom } from "@/lib/public";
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

export default async function HomePage() {
  const catalog = await getCatalog();
  const featuredProducts = catalog.listProducts({ pageSize: 6 }).items.filter((product) => product.image).slice(0, 3);
  const featuredProjects = catalog.listProjects().filter((project) => project.image).slice(0, 2);

  const families = [
    { title: "Pérgolas y estructuras", description: "Crear sombra junto a casa o en el jardín.", href: "/pergolas", image: "/images/wo-master/pergola.webp" },
    { title: "Tarimas exteriores", description: "Instalar o renovar el suelo de tu terraza.", href: "/tarimas", image: "/images/wo-master/deck.webp" },
    { title: "Vallas y cerramientos", description: "Ganar privacidad sin perder luz.", href: "/vallas", image: "/images/wo-studios/fence.webp" },
    { title: "Revestimientos exteriores", description: "Vestir una fachada, una pared o un techo.", href: "/revestimientos", image: "/images/wo-master/cladding.webp" },
    { title: "Mantenimiento y reparaciones", description: "Recuperar la madera que ya tienes.", href: "/mantenimiento", image: "/images/wo-master/maintenance.webp" },
  ];

  return (
    <>
      <div className={`${styles.shell} ${homeStyles.homeShell}`}>
        <section className={`${styles.section} ${homeStyles.homeIntro}`}>
          <div className={`${styles.hero} ${homeStyles.homeHero}`}>
            <div className={`${styles.heroCopy} ${homeStyles.homeHeroCopy}`}>
              <span className={homeStyles.heroEyebrow}>Carpintería exterior · Barcelona y el Maresme</span>
              <h1>Pérgolas, tarimas y exteriores en madera</h1>
              <p>Elige cómo quieres vivir tu terraza. Te ayudamos a escoger la madera y nos encargamos de instalarla.</p>
              <div className={`${styles.actions} ${homeStyles.homeHeroActions}`}>
                <Link className={`${styles.primary} ${homeStyles.homePrimary}`} href="/contacto">Iniciar un proyecto</Link>
                <Link className={`${styles.secondary} ${homeStyles.homeSecondary}`} href="#soluciones">Explorar soluciones</Link>
              </div>
            </div>
            <div className={`${styles.heroMedia} ${homeStyles.homeHeroMedia}`}>
              <Image
                src={heroImage}
                alt="Recreación IA de un espacio exterior con pérgola y tarima de madera"
                fill
                priority
                sizes="100vw"
              />
              <span className={homeStyles.imageCaption}>Recreación IA</span>
            </div>
          </div>
        </section>

        <section id="soluciones" className={`${styles.section} ${homeStyles.homeSection}`}>
          <h2 className={homeStyles.sectionTitle}>¿Qué quieres construir o renovar?</h2>
          <div className={homeStyles.familiesGrid}>
            {families.map((family) => (
              <Link key={family.href} href={family.href} className={homeStyles.familyCard}>
                <div className={homeStyles.familyMedia}>
                  <Image src={family.image} alt="" fill sizes="(max-width:700px) 50vw, 20vw" />
                </div>
                <div className={homeStyles.familyBody}>
                  <h3>{family.title}</h3>
                  <p>{family.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className={`${styles.section} ${homeStyles.homeSection}`}>
          <div className={homeStyles.maintenanceFeature}>
            <div className={homeStyles.campaignMedia}>
              <Image src="/images/wo-master/restore.webp" alt="Reparación y puesta a punto de una tarima exterior" fill sizes="(max-width:700px) 100vw, 50vw" />
            </div>
            <div className={homeStyles.campaignCopy}>
              <span className={homeStyles.eyebrow}>Mantenimiento</span>
              <h2 className={homeStyles.sectionTitle}>Prepara tu tarima para el verano.</h2>
              <p>Si la madera ha perdido color, hay tablas sueltas o el acabado está deteriorado, podemos ayudarte a recuperar tu terraza.</p>
              <Link className={styles.primary} href="/mantenimiento?elemento=tarima">Consultar por mi tarima</Link>
            </div>
          </div>
        </section>

        {(featuredProducts.length > 0 || featuredProjects.length > 0) && (
          <section className={`${styles.section} ${homeStyles.homeSection}`}>
            <h2 className={homeStyles.sectionTitle}>La madera, de cerca</h2>
            <div className={homeStyles.featuredGrid}>
              {featuredProducts.map((product) => (
                <Link key={product.id} href={`/productos/${product.slug}`} className={homeStyles.featuredCard}>
                  <div className={homeStyles.featuredMedia}>
                    {product.image
                      ? <Image src={product.image.url} alt={product.image.alt || product.name} fill sizes="(max-width:700px) 100vw, 33vw" />
                      : <span>Imagen pendiente</span>}
                  </div>
                  <div className={homeStyles.featuredBody}>
                    <span>{/^(Origen|Adosada|Modular)$/i.test(product.name) ? "Modelo constructivo" : "Material"}</span>
                    <h3>{product.name}</h3>
                    {product.tagline && <p>{product.tagline}</p>}
                  </div>
                </Link>
              ))}
              {featuredProjects.map((project) => (
                <Link key={project.id} href={`/proyectos/${project.slug}`} className={homeStyles.featuredCard}>
                  <div className={homeStyles.featuredMedia}>
                    {project.image
                      ? <Image src={project.image.url} alt={project.image.alt || project.name} fill sizes="(max-width:700px) 100vw, 33vw" />
                      : <span>Proyecto publicado</span>}
                  </div>
                  <div className={homeStyles.featuredBody}>
                    <span>{project.conceptual ? "Idea conceptual" : "Proyecto"}</span>
                    <h3>{project.name}</h3>
                    {project.summary && <p>{project.summary}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className={`${styles.section} ${homeStyles.homeSection}`}>
          <div className={homeStyles.pergolaFeature}>
            <div className={homeStyles.pergolaCopy}>
              <span className={homeStyles.eyebrow}>Pérgolas y estructuras</span>
              <h2 className={homeStyles.sectionTitle}>Una pérgola para tu terraza</h2>
              <p>¿Junto a la casa o en medio del jardín? Empieza por dónde quieres la sombra.</p>
              <div className={homeStyles.modelNames}>
                {[["Origen","origen"],["Adosada","adosada"],["Modular","modular"]].map(([name,model])=>(
                  <Link key={model} href={`/pergolas?modelo=${model}`}>{name}<span aria-hidden="true">→</span></Link>
                ))}
              </div>
              <Link className={styles.primary} href="/pergolas">Diseñar mi pérgola</Link>
            </div>
            <div className={homeStyles.pergolaMedia}>
              <Image src="/images/wo-pergolas/concept.webp" alt="Recreación IA de una pérgola de madera junto a una vivienda" fill sizes="(max-width:700px) 100vw, 55vw" />
              <span>Recreación IA</span>
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${homeStyles.homeSection}`}>
          <div className={homeStyles.inspirationHead}>
            <div>
              <span className={homeStyles.eyebrow}>Ideas para el exterior</span>
              <h2 className={homeStyles.sectionTitle}>Cómo resolvemos los encuentros</h2>
            </div>
            <Link className={homeStyles.textLink} href="/inspiracion">Ver inspiración →</Link>
          </div>
          {featuredProjects.length > 0 ? (
            <Link href={`/proyectos/${featuredProjects[0].slug}`} className={homeStyles.inspirationFeature}>
              <div className={homeStyles.inspirationMain}>
                {featuredProjects[0].image ? <Image src={featuredProjects[0].image.url} alt={featuredProjects[0].image.alt || featuredProjects[0].name} fill sizes="(max-width:700px) 100vw, 58vw" /> : null}
              </div>
              <div className={homeStyles.inspirationCopy}>
                <span>{featuredProjects[0].conceptual ? "Idea conceptual" : "Proyecto"}</span>
                <h3>{featuredProjects[0].name}</h3>
                <p>{featuredProjects[0].summary}</p>
              </div>
            </Link>
          ) : (
            <div className={homeStyles.detailFeature}>
              <span>Detalle constructivo</span>
              <h3>El borde de una tarima</h3>
              <p>Antes de colocar las tablas, revisamos cómo termina el suelo junto a la puerta y por dónde saldrá el agua.</p>
              <Link className={homeStyles.textLink} href="/tarimas">Ver soluciones de tarima →</Link>
            </div>
          )}
        </section>

        <section className={`${styles.section} ${homeStyles.homeSection}`}>
          <h2 className={homeStyles.sectionTitle}>Cómo trabajamos</h2>
          <div className={homeStyles.flowSteps}>
            <div className={homeStyles.step}>
              <h3>Cuéntanos tu idea</h3>
              <p>Una foto y el municipio nos ayudan a situarnos.</p>
            </div>
            <div className={homeStyles.step}>
              <h3>Elegimos y medimos</h3>
              <p>Revisamos el espacio y elegimos los materiales contigo.</p>
            </div>
            <div className={homeStyles.step}>
              <h3>Presupuestamos e instalamos</h3>
              <p>Con tu aprobación, acordamos el suministro y el montaje.</p>
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${homeStyles.homeSection}`}>
          <div className={homeStyles.professionalFeature}>
            <div>
              <span className={homeStyles.eyebrow}>Profesionales</span>
              <h2>¿Trabajas en un proyecto de exterior?</h2>
            </div>
            <p>Colaboramos con estudios de arquitectura y valoramos intervenciones en terrazas de restaurantes y hoteles.</p>
            <Link className={homeStyles.textLink} href="/profesionales">Área de profesionales →</Link>
          </div>
        </section>

        <section className={`${styles.section} ${homeStyles.homeSection}`}>
          <div className={homeStyles.finalCta}>
            <div>
              <span className={homeStyles.eyebrow}>Cuéntanos qué tienes en mente</span>
              <h2>Hablemos de tu próximo proyecto</h2>
              <p>Asesoramiento, suministro e instalación en Barcelona y Maresme.</p>
            </div>
            <div className={homeStyles.finalActions}>
              <Link href="/contacto" className={styles.primary}>Solicitar una visita</Link>
              <Link href="/contacto" className={styles.secondary}>Contactar</Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
