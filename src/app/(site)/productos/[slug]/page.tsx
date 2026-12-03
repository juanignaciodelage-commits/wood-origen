import type { Metadata } from "next";
import { Badge, Container, Grid, Heading, Stack } from "@/ui/primitives";
import { Section } from "@/ui/composed/Section";
import { MediaGallery } from "@/features/site/MediaGallery";
import { PageHeader } from "@/features/site/PageHeader";
import { ProductPanel } from "@/features/site/ProductPanel";
import { ProjectCard, ServiceCard } from "@/features/site/cards";
import { SurfaceCalculator } from "@/features/site/SurfaceCalculator";
import styles from "@/features/site/page.module.css";
import { getCatalog, metadataFrom, orNotFound, redirectToCanonical } from "@/lib/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const { item } = orNotFound(() => catalog.getProduct(slug));
  return metadataFrom(item.seo, `/productos/${item.slug}`);
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const resolved = orNotFound(() => catalog.getProduct(slug));
  redirectToCanonical(resolved, "/productos", slug);
  const p = resolved.item;
  const images = [p.image, ...p.gallery].filter((i): i is NonNullable<typeof i> => !!i);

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
      </PageHeader>
      <Container>
        <div className={styles.two}>
          <MediaGallery images={images} label={p.name} />
          <div className={styles.sticky}>
            <ProductPanel product={p} />
            {/* Calculadora de superficie para tarimas y revestimientos */}
            {(p.category?.slug === "cat_tarimas" || p.category?.slug === "cat_revestimientos") && (
              <div style={{ marginTop: "2rem" }}>
                <SurfaceCalculator pricePerM2={p.price?.amount ?? undefined} unit={p.price?.unit} />
              </div>
            )}
          </div>
        </div>
      </Container>

      <Section tight>
        <div className={styles.two}>
          <Stack gap={4}>
            <Heading size="md">Descripción</Heading>
            <p className={styles.prose}>{p.description}</p>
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
