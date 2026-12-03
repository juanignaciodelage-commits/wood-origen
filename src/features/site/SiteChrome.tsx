import Link from "next/link";
import Image from "next/image";
import type { PublicCompany, PublicCategory } from "@/core/application/public/dto";
import { ButtonLink, Container, Icon } from "@/ui/primitives";
import { getCatalog } from "@/lib/public";
import styles from "./SiteChrome.module.css";

function Brand({ company }: { company: PublicCompany }) {
  return (
    <Link href="/" className={styles.brand} aria-label={`${company.name} · inicio`}>
      {company.logo ? (
        <Image src={company.logo.url} alt={company.name} width={160} height={44} unoptimized style={{ height: 44, width: "auto" }} />
      ) : (
        <>
          <span className={styles.brandName}>{company.name}</span>
          <span className={styles.brandTag}>{company.tagline}</span>
        </>
      )}
    </Link>
  );
}

function MegaMenu({ categories }: { categories: PublicCategory[] }) {
  const solutions = categories.slice(0, 4);
  const wood = categories.slice(4, 7);
  
  return (
    <nav className={styles.megamenu} aria-label="Soluciones">
      <div className={styles.megagrid}>
        <div>
          <h4 className={styles.megahead}>Soluciones en madera</h4>
          <ul className={styles.megalist}>
            {solutions.map((c) => (
              <li key={c.id}>
                <Link href={`/categorias/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className={styles.megahead}>Especialidades</h4>
          <ul className={styles.megalist}>
            {wood.map((c) => (
              <li key={c.id}>
                <Link href={`/categorias/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className={styles.megahead}>Servicios</h4>
          <ul className={styles.megalist}>
            <li>
              <Link href="/servicios">Todos los servicios</Link>
            </li>
            <li>
              <Link href="/mantenimiento">Mantenimiento</Link>
            </li>
            <li>
              <Link href="/contacto">Asesoramiento</Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className={styles.megahead}>Información</h4>
          <ul className={styles.megalist}>
            <li>
              <Link href="/proyectos">Trabajos realizados</Link>
            </li>
            <li>
              <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export async function SiteHeader({ company }: { company: PublicCompany }) {
  const catalog = await getCatalog();
  const categories = catalog.listCategories();

  return (
    <header className={styles.header}>
      <Container>
        <div className={styles.bar}>
          <Brand company={company} />
          <details className={styles.megadetails}>
            <summary className={styles.megabtn}>
              Soluciones <span className={styles.megaarrow}>▾</span>
            </summary>
            <MegaMenu categories={categories} />
          </details>
          <nav className={styles.nav} aria-label="Principal">
            {company.navigation.map((l) => (
              <Link key={l.href} href={l.href} className={styles.link}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className={styles.cta}>
            <ButtonLink href={company.headerCta.href}>{company.headerCta.label}</ButtonLink>
          </div>
          <details className={styles.mobile}>
            <summary aria-label="Abrir menú">
              <Icon name="menu" size={26} />
            </summary>
            <div className={styles.panel}>
              <details className={styles.mobilemega}>
                <summary className={styles.mobilemegabtn}>Soluciones</summary>
                <div className={styles.mobilemegalist}>
                  {categories.map((c) => (
                    <Link key={c.id} href={`/categorias/${c.slug}`} className={styles.link}>
                      {c.name}
                    </Link>
                  ))}
                </div>
              </details>
              {company.navigation.map((l) => (
                <Link key={l.href} href={l.href} className={styles.link}>
                  {l.label}
                </Link>
              ))}
              <ButtonLink href={company.headerCta.href} block>
                {company.headerCta.label}
              </ButtonLink>
            </div>
          </details>
        </div>
      </Container>
    </header>
  );
}

export function SiteFooter({ company, pages }: { company: PublicCompany; pages: { slug: string; title: string }[] }) {
  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.cols}>
          <div>
            <strong style={{ fontFamily: "var(--font-heading)", fontSize: "1.5rem" }}>{company.name}</strong>
            <p className={styles.about}>{company.description}</p>
          </div>
          <div>
            <h4>Explora</h4>
            <ul>
              {company.navigation.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Información</h4>
            <ul>
              <li>
                <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
              </li>
              <li>
                <Link href="/contacto">Contacto</Link>
              </li>
              {pages.map((p) => (
                <li key={p.slug}>
                  <Link href={`/p/${p.slug}`}>{p.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Contacto</h4>
            <ul>
              {company.email && <li>{company.email}</li>}
              {company.phone && <li>{company.phone}</li>}
              {company.address && <li>{company.address}</li>}
              {company.hours && <li>{company.hours}</li>}
            </ul>
          </div>
        </div>
        <div className={styles.legal}>
          <span>
            © {new Date().getFullYear()} {company.name}
          </span>
          <span>{company.footerNote}</span>
        </div>
      </Container>
    </footer>
  );
}
