import type { Metadata } from "next";
import { Container, Heading, Media, Stack } from "@/ui/primitives";
import { PageHeader } from "@/features/site/PageHeader";
import styles from "@/features/site/page.module.css";
import { getCatalog, metadataFrom, orNotFound, redirectToCanonical } from "@/lib/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const { item } = orNotFound(() => catalog.getPage(slug));
  return metadataFrom(item.seo, `/p/${item.slug}`);
}

export default async function ContentPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const resolved = orNotFound(() => catalog.getPage(slug));
  redirectToCanonical(resolved, "/p", slug);
  const page = resolved.item;
  return (
    <>
      <PageHeader crumbs={[{ label: "Inicio", href: "/" }, { label: page.title }]} title={page.title} lead={page.intro} />
      <Container narrow>
        <Stack gap={6}>
          {page.sections.map((s, i) => (
            <Stack key={i} gap={3}>
              {s.heading && <Heading size="md">{s.heading}</Heading>}
              {s.image && (
                <div style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: "var(--radius-media)", overflow: "hidden" }}>
                  <Media image={s.image} label={s.heading || page.title} />
                </div>
              )}
              <p className={styles.prose}>{s.body}</p>
            </Stack>
          ))}
        </Stack>
      </Container>
    </>
  );
}
