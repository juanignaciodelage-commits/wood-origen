import type { Metadata } from "next";
import { Badge, ButtonLink, Container, Grid, Heading, Stack } from "@/ui/primitives";
import { Section } from "@/ui/composed/Section";
import { MediaGallery } from "@/features/site/MediaGallery";
import { PageHeader } from "@/features/site/PageHeader";
import { ProductCard, ServiceCard } from "@/features/site/cards";
import styles from "@/features/site/page.module.css";
import { getCatalog, metadataFrom, orNotFound, redirectToCanonical } from "@/lib/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const { item } = orNotFound(() => catalog.getProject(slug));
  return metadataFrom(item.seo, `/proyectos/${item.slug}`);
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const resolved = orNotFound(() => catalog.getProject(slug));
  redirectToCanonical(resolved, "/proyectos", slug);
  const p = resolved.item;
  const images = [p.image, ...p.gallery].filter((i): i is NonNullable<typeof i> => !!i);

  return (
    <>
      <PageHeader crumbs={[{ label: "Inicio", href: "/" }, { label: "Proyectos", href: "/proyectos" }, { label: p.name }]} eyebrow={p.conceptual ? "Proyecto conceptual" : undefined} title={p.name} lead={p.summary} />
      <Container>
        <div className={styles.two}>
          <Stack gap={4}>
            <MediaGallery images={images} label={p.name} />
            {p.description && <p className={styles.prose}>{p.description}</p>}
          </Stack>
          <div className={styles.sticky}>
            <Stack gap={4}>
              <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-card)", padding: "var(--space-5)" }}>
                <Stack gap={4}>
                  <Heading size="md">Ficha del proyecto</Heading>
                  <dl className={styles.facts}>
                    {p.facts.map((f) => (
                      <div key={f.label}>
                        <dt>{f.label}</dt>
                        <dd>{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {p.scope.length > 0 && (
                    <>
                      <Heading size="sm">Alcance de nuestro trabajo</Heading>
                      <ul className={styles.list}>
                        {p.scope.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <ButtonLink href={`/contacto?proyecto=${p.slug}`} size="lg" block>
                    Quiero un proyecto similar
                  </ButtonLink>
                  {p.conceptual && <Badge tone="outline">Imágenes y datos conceptuales · no es una oferta</Badge>}
                </Stack>
              </div>
            </Stack>
          </div>
        </div>
      </Container>

      {(p.services.length > 0 || p.products.length > 0) && (
        <Section tone="alt">
          {p.services.length > 0 && (
            <>
              <Section.Header>
                <Section.Title>Servicios</Section.Title>
              </Section.Header>
              <Grid cols={3} gap={4}>
                {p.services.map((s) => (
                  <ServiceCard key={s.id} service={s} />
                ))}
              </Grid>
            </>
          )}
          {p.products.length > 0 && (
            <div style={{ marginTop: "var(--space-7)" }}>
              <Section.Header>
                <Section.Title>Materiales</Section.Title>
              </Section.Header>
              <Grid cols={3} gap={4}>
                {p.products.map((x) => (
                  <ProductCard key={x.id} product={x} />
                ))}
              </Grid>
            </div>
          )}
        </Section>
      )}
    </>
  );
}
