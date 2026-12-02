import type { Metadata } from "next";
import { Container, Grid, Heading, Media, Stack } from "@/ui/primitives";
import { Section } from "@/ui/composed/Section";
import { MediaGallery } from "@/features/site/MediaGallery";
import { PageHeader } from "@/features/site/PageHeader";
import { ServicePanel } from "@/features/site/ServicePanel";
import { ProductCard, ProjectCard } from "@/features/site/cards";
import styles from "@/features/site/page.module.css";
import { getCatalog, metadataFrom, orNotFound, redirectToCanonical } from "@/lib/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const { item } = orNotFound(() => catalog.getService(slug));
  return metadataFrom(item.seo, `/servicios/${item.slug}`);
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const resolved = orNotFound(() => catalog.getService(slug));
  redirectToCanonical(resolved, "/servicios", slug);
  const s = resolved.item;
  const images = [s.image, ...s.gallery].filter((i): i is NonNullable<typeof i> => !!i);
  const whatsapp = catalog.getCompany()?.whatsapp;

  return (
    <>
      <PageHeader crumbs={[{ label: "Inicio", href: "/" }, { label: "Servicios", href: "/servicios" }, { label: s.name }]} title={s.name} lead={s.summary} />
      <Container>
        <div className={styles.two}>
          <Stack gap={5}>
            <MediaGallery images={images} label={s.name} />
            {s.description && <p className={styles.prose}>{s.description}</p>}
            {s.includes.length > 0 && (
              <Stack gap={2}>
                <Heading size="sm">Qué incluye</Heading>
                <ul className={styles.list}>
                  {s.includes.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </Stack>
            )}
            {s.notIncluded.length > 0 && (
              <Stack gap={2}>
                <Heading size="sm">Qué comprobar</Heading>
                <ul className={styles.list}>
                  {s.notIncluded.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </Stack>
            )}
          </Stack>
          <div className={styles.sticky}>
            <ServicePanel service={s} whatsapp={whatsapp} />
          </div>
        </div>
      </Container>

      {s.products.length > 0 && (
        <Section tone="alt">
          <Section.Header>
            <Section.Title>Materiales relacionados</Section.Title>
          </Section.Header>
          <Grid cols={3} gap={4}>
            {s.products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Grid>
        </Section>
      )}
      {s.projects.length > 0 && (
        <Section>
          <Section.Header>
            <Section.Title>Proyectos</Section.Title>
          </Section.Header>
          <Grid cols={3} gap={4}>
            {s.projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </Grid>
        </Section>
      )}
    </>
  );
}
