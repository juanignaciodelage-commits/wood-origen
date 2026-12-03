import { Container, Grid, Heading, Stack } from "@/ui/primitives";
import { Section } from "@/ui/composed/Section";
import { PageHeader } from "@/features/site/PageHeader";
import { ServiceCard } from "@/features/site/cards";
import styles from "@/features/site/page.module.css";
import { getCatalog } from "@/lib/public";

export default async function MantenimientoPage() {
  const catalog = await getCatalog();
  const services = catalog.listServices();
  
  // Filter services related to maintenance/repair
  const maintenanceServices = services.filter(s => 
    s.name.toLowerCase().includes('restaur') ||
    s.name.toLowerCase().includes('mantenimient') ||
    s.name.toLowerCase().includes('reparaci')
  );

  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Inicio", href: "/" },
          { label: "Mantenimiento" },
        ]}
        title="Mantenimiento"
        lead="Reparaciones, restauración y mantenimiento especializado de madera para exteriores"
      />
      <Container>
        <Section>
          <Section.Header>
            <Section.Title>Servicios de Mantenimiento</Section.Title>
            <p className={styles.prose}>
              Desde pequeñas reparaciones puntuales hasta restauración completa de superficies, 
              nos encargamos de mantener tus espacios en perfecto estado. Barcelona y Maresme.
            </p>
          </Section.Header>
          {maintenanceServices.length > 0 ? (
            <Grid cols={3} gap={4}>
              {maintenanceServices.map((s) => (
                <ServiceCard key={s.id} service={s} />
              ))}
            </Grid>
          ) : (
            <p className={styles.prose}>
              Ofrecemos servicios de mantenimiento y restauración bajo consulta.
            </p>
          )}
        </Section>
      </Container>

      <Section tone="alt">
        <Stack gap={4}>
          <Heading size="lg">¿Qué necesitas?</Heading>
          <div className={styles.prose}>
            <ul>
              <li><strong>Reparaciones puntuales:</strong> Tablones deteriorados, grietas, levantamientos</li>
              <li><strong>Restauración de madera:</strong> Recuperación de superficies con tratamiento compatible</li>
              <li><strong>Mantenimiento de tarimas:</strong> Limpieza profunda, lijado y acabado protector</li>
              <li><strong>Sustitución de piezas:</strong> Cambio de tablones dañados sin reconstruir toda la superficie</li>
              <li><strong>Reparación de vallas y celosías:</strong> Reemplazo de lamas, refuerzo estructural</li>
              <li><strong>Pequeños trabajos de carpintería:</strong> Ajustes, fijaciones, mejoras funcionales</li>
            </ul>
            <p style={{ marginTop: "1.5rem" }}>
              <strong>Ubicación:</strong> Barcelona y Maresme, con base en El Masnou.<br/>
              <strong>Proceso:</strong> Solicita una valoración, visitamos tu espacio, presupuesto sin compromiso.
            </p>
          </div>
        </Stack>
      </Section>

      <Section>
        <Stack gap={4}>
          <Heading size="lg">Solicitar Valoración</Heading>
          <p className={styles.prose}>
            Describe tu necesidad en detalle. Nos pondremos en contacto para valorar el trabajo 
            sin compromiso.
          </p>
          <div>
            <a 
              href="/contacto?tema=mantenimiento" 
              className="btn btn-primary"
              style={{
                display: "inline-block",
                padding: "0.75rem 2rem",
                backgroundColor: "#414125",
                color: "#FAF6EE",
                borderRadius: "9999px",
                textDecoration: "none",
                fontWeight: 500,
              }}
            >
              Solicitar Valoración →
            </a>
          </div>
        </Stack>
      </Section>
    </>
  );
}
