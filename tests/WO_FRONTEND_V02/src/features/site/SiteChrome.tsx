import Link from "next/link";
import Image from "next/image";
import type { PublicCompany } from "@/core/application/public/dto";
import { getCatalog } from "@/lib/public";
import { Container } from "@/ui/primitives";
import { SiteNav } from "./SiteNav";
import styles from "./SiteChrome.module.css";
export async function SiteHeader({company}:{company:PublicCompany}){const categories=(await getCatalog()).listCategories();return <header className={styles.header}><div className={styles.bar}><Link href="/" className={styles.brand} aria-label="Wood Origen · Inicio"><Image src="/images/wo-master/logo-horizontal.svg" alt={company.name} width={244} height={32} unoptimized priority style={{width:"100%",height:"auto"}}/></Link><SiteNav categories={categories}/><Link className={styles.cta} href="/contacto">Solicitar presupuesto →</Link></div></header>}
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
              {company.email && !company.email.endsWith(".example") && <li>{company.email}</li>}
              {company.phone && !/600\s*000\s*000/.test(company.phone) && <li>{company.phone}</li>}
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
