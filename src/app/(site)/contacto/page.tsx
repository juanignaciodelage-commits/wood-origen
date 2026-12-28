import type { Metadata } from "next";
import Link from "next/link";
import { Container, Heading, Stack } from "@/ui/primitives";
import { PageHeader } from "@/features/site/PageHeader";
import { RequestForm } from "@/features/site/RequestForm";
import styles from "@/features/site/page.module.css";
import { getCatalog } from "@/lib/public";

export const metadata: Metadata = { title: "Contacto", alternates: { canonical: "/contacto" } };

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string,string|string[]|undefined>> }) {
  const company = (await getCatalog()).getCompany();
  const search = await searchParams;
  const project = typeof search.proyecto==="string" ? search.proyecto : "";
  const tipo = typeof search.tipo==="string" ? search.tipo : "";
  const sector = typeof search.sector==="string" ? search.sector : "";
  const material = typeof search.material==="string" ? search.material : "";
  const model = typeof search.modelo==="string" ? search.modelo : "";
  const prefix = [
    project ? `Referencia: ${project}` : null,
    tipo === "profesional" ? "Consulta profesional" : null,
    sector ? `Sector: ${sector}` : null,
    model ? `Modelo: ${model}` : null,
    material ? `Material: ${material}` : null,
  ].filter(Boolean).join("\n");
  return (
    <>
      <PageHeader crumbs={[{ label: "Inicio", href: "/" }, { label: "Contacto" }]} title="Contacto y presupuesto" lead="Cuéntanos tu proyecto y te responderemos lo antes posible." />
      <Container>
        {(project || tipo || sector || material || model) && (
          <div className={styles.summary} aria-label="Resumen de la consulta">
            <strong>Resumen de tu proyecto</strong>
            {project && <span>Referencia: {project}</span>}
            {tipo && <span>Tipo: consulta profesional</span>}
            {sector && <span>Sector: {sector === "arquitectura" ? "Arquitectura y colaboración" : "Empresa y hostelería"}</span>}
            {model && <span>Modelo: {model}</span>}
            {material && <span>Material: {material}</span>}
            <Link href="/contacto" className={styles.summaryReset}>Empezar de nuevo</Link>
          </div>
        )}
        <div className={styles.two}>
          <RequestForm type="contact" submitLabel="Enviar mensaje" messagePrefix={prefix} />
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
