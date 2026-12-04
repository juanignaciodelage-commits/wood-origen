import type { Metadata } from "next";
import { Container, Heading, Stack } from "@/ui/primitives";
import { PageHeader } from "@/features/site/PageHeader";
import { RequestForm } from "@/features/site/RequestForm";
import styles from "@/features/site/page.module.css";
import { getCatalog } from "@/lib/public";

export const metadata: Metadata = { title: "Contacto", alternates: { canonical: "/contacto" } };

export default async function ContactPage() {
  const company = (await getCatalog()).getCompany();
  return (
    <>
      <PageHeader crumbs={[{ label: "Inicio", href: "/" }, { label: "Contacto" }]} title="Contacto y presupuesto" lead="Cuéntanos tu proyecto y te responderemos lo antes posible." />
      <Container>
        <div className={styles.two}>
          <RequestForm type="contact" submitLabel="Enviar mensaje" />
          <Stack gap={4}>
            <Heading size="md">Datos de contacto</Heading>
            <dl className={styles.facts}>
              {company?.email && !company.email.endsWith(".example") && (
                <div>
                  <dt>Email</dt>
                  <dd>{company.email}</dd>
                </div>
              )}
              {company?.phone && !/600\s*000\s*000/.test(company.phone) && (
                <div>
                  <dt>Teléfono</dt>
                  <dd>{company.phone}</dd>
                </div>
              )}
              {company?.address && (
                <div>
                  <dt>Zona</dt>
                  <dd>{company.address}</dd>
                </div>
              )}
              {company?.hours && (
                <div>
                  <dt>Horario</dt>
                  <dd>{company.hours}</dd>
                </div>
              )}
            </dl>
            {company && company.serviceAreas.length > 0 && (
              <>
                <Heading size="sm">Zonas de servicio</Heading>
                <ul className={styles.list}>
                  {company.serviceAreas.map((a) => (
                    <li key={a.name}>
                      {a.name} {a.description && <span style={{ color: "var(--color-text-muted)" }}>· {a.description}</span>}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Stack>
        </div>
      </Container>
    </>
  );
}
