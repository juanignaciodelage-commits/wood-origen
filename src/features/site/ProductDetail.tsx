import Link from "next/link";
import { Badge, Container, Grid, Heading, Stack } from "@/ui/primitives";
import { Section } from "@/ui/composed/Section";
import { ProductExperience } from "@/features/site/ProductExperience";
import { PageHeader } from "@/features/site/PageHeader";
import { ProductCard, ProjectCard, ServiceCard } from "@/features/site/cards";
import type { PublicProduct } from "@/core/application/public/dto";
import styles from "@/features/site/page.module.css";

export function ProductDetail({ product: p, returnTo = null, preview = false }: { product: PublicProduct; returnTo?: string | null; preview?: boolean }) {
  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Inicio", href: "/" },
          ...(p.category ? [{ label: p.category.name, href: `/categorias/${p.category.slug}` }] : []),
          { label: p.name },
        ]}
        title={p.name}
        lead={p.tagline}
      >
        {p.badge && <Badge tone="brand">{p.badge}</Badge>}
        {returnTo && (
          <Link href={returnTo} style={{ fontSize: "var(--font-size-sm)", fontWeight: "var(--font-weight-semibold)" }}>
            ← Volver a los resultados
          </Link>
        )}
      </PageHeader>
      <Container>
        <ProductExperience product={p} preview={preview} />
      </Container>

      <Section tight>
        <div className={styles.two}>
          <Stack gap={4}>
            {p.description && <><Heading size="md">Descripción</Heading><p className={styles.prose}>{p.description}</p></>}
            {p.applications.length > 0 && (
              <>
                <Heading size="sm">Aplicaciones</Heading>
                <ul className={styles.list}>
                  {p.applications.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </>
            )}
          </Stack>
          {p.specs.length > 0 && (
            <Stack gap={3}>
              <Heading size="md">Especificaciones</Heading>
              <dl className={styles.facts}>
                {p.specs.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
              <p className={styles.notice}>Precios indicativos. El alcance (transporte, instalación, impuestos) se confirma en el presupuesto.</p>
            </Stack>
          )}
        </div>
      </Section>

      {p.category?.id === "cat_tarimas" && (p.advantages.length > 0 || p.limitations.length > 0 || p.installationRecommendations.length > 0 || p.maintenance.length > 0) && (
        <Section tone="alt">
          <Stack gap={4}>
            {([
              ["Ventajas", p.advantages],
              ["Limitaciones", p.limitations],
              ["Instalación", p.installationRecommendations],
              ["Mantenimiento", p.maintenance],
            ] as const).map(([title, items]) => items.length > 0 && (
              <div key={title}><Heading size="sm">{title}</Heading><ul className={styles.list}>{items.map((item) => <li key={item}>{item}</li>)}</ul></div>
            ))}
          </Stack>
        </Section>
      )}

      {p.category?.id === "cat_tarimas" && (p.accessories.length > 0 || p.alternatives.length > 0) && (
        <Section>
          {p.accessories.length > 0 && <><Section.Header><Section.Title>Accesorios relacionados</Section.Title></Section.Header><Grid cols={3} gap={4}>{p.accessories.map((item) => <ProductCard key={item.id} product={item} />)}</Grid></>}
          {p.alternatives.length > 0 && <><Section.Header><Section.Title>Materiales alternativos</Section.Title></Section.Header><Grid cols={3} gap={4}>{p.alternatives.map((item) => <ProductCard key={item.id} product={item} />)}</Grid></>}
        </Section>
      )}

      {p.services.length > 0 && (
        <Section tone="alt">
          <Section.Header>
            <Section.Title>Servicios relacionados</Section.Title>
          </Section.Header>
          <Grid cols={3} gap={4}>
            {p.services.map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </Grid>
        </Section>
      )}

      {p.projects.length > 0 && (
        <Section>
          <Section.Header>
            <Section.Title>Proyectos con este material</Section.Title>
          </Section.Header>
          <Grid cols={3} gap={4}>
            {p.projects.map((x) => (
              <ProjectCard key={x.id} project={x} />
            ))}
          </Grid>
        </Section>
      )}
    </>
  );
}
