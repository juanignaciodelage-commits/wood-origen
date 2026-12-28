import Link from "next/link";
import Image from "next/image";
import type { PublicCompany } from "@/core/application/public/dto";
import type { PublicCategory } from "@/core/application/public/dto";
import { Container } from "@/ui/primitives";
import { SiteNav } from "./SiteNav";
import { getCommercialFooterLinks } from "./commercial-launch";
import styles from "./SiteChrome.module.css";
export function SiteHeader({company,categories}:{company:PublicCompany;categories:PublicCategory[]}){return <header className={styles.header}><div className={styles.bar}><Link href="/" className={styles.brand} aria-label="Wood Origen · Inicio"><Image src="/images/wo-master/logo-horizontal.svg" alt={company.name} width={244} height={32} unoptimized priority style={{width:"100%",height:"auto"}}/></Link><SiteNav categories={categories}/><Link className={styles.cta} href="/contacto">Iniciar un proyecto</Link></div></header>}
export function SiteFooter({ company, pages, categories }: { company: PublicCompany; pages: { slug: string; title: string }[]; categories: PublicCategory[] }) {
  const navigation = getCommercialFooterLinks(categories, company.navigation);
  const footerNote = /precio[s]?\s+simulad|no\s+son\s+ofertas/i.test(company.footerNote) ? "" : company.footerNote;
  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.cols}>
          <div>
            <Image
              src="/images/wo-master/logo-horizontal.svg"
              alt={company.name}
              width={200}
              height={26}
              unoptimized
              style={{ width: "200px", maxWidth: "100%", height: "auto", filter: "brightness(0) invert(1)", marginBottom: "12px" }}
            />
            <p className={styles.location}>Carpintería exterior en El Masnou · Barcelona y el Maresme</p>
            <p className={styles.about}>{company.description}</p>
          </div>
          <div>
            <h4>Explora</h4>
            <ul>
              <li><Link href="/inspiracion">Inspiración</Link></li>
              <li><Link href="/profesionales">Profesionales</Link></li>
              {navigation.map((l) => (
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
          {footerNote ? <span>{footerNote}</span> : null}
        </div>
      </Container>
    </footer>
  );
}
