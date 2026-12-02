import { ButtonLink, Grid, Icon, Media, isIconName, type IconName } from "@/ui/primitives";
import { Hero } from "@/ui/composed/Hero";
import { Section } from "@/ui/composed/Section";
import { Accordion } from "@/ui/composed/Accordion";
import { CategoryCard, ProductCard, ProjectCard, ServiceCard } from "@/features/site/cards";
import { FaqJsonLd } from "@/features/site/JsonLd";
import { FALLBACK_COMPANY } from "@/features/site/fallback-company";
import { getCatalog } from "@/lib/public";
import { metadataFrom } from "@/lib/public";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const company = (await getCatalog()).getCompany() ?? FALLBACK_COMPANY;
  return { ...metadataFrom(company.seo, "/"), title: { absolute: company.seo.title || company.name } };
}

export default async function HomePage() {
  const catalog = await getCatalog();
  const company = catalog.getCompany() ?? FALLBACK_COMPANY;
  const categories = catalog.listCategories();
  const featured = catalog.featuredProducts(6);
  const services = catalog.listServices().slice(0, 3);
  const projects = catalog.featuredProjects(3);
  const faqs = catalog.listFaqs({ featured: true });
  const { hero } = company;

  return (
    <>
      <Hero background={<Media image={hero.image} label={hero.title} priority decorative sizes="100vw" />}>
        {hero.eyebrow && <Hero.Eyebrow>{hero.eyebrow}</Hero.Eyebrow>}
        <Hero.Title>{hero.title}</Hero.Title>
        <Hero.Text>{hero.subtitle}</Hero.Text>
        <Hero.Actions>
          <ButtonLink href={hero.primaryCta.href} size="lg">
            {hero.primaryCta.label} <Icon name="arrow" size={18} />
          </ButtonLink>
          <ButtonLink href={hero.secondaryCta.href} variant="light" size="lg">
            {hero.secondaryCta.label}
          </ButtonLink>
        </Hero.Actions>
        {hero.highlights.length > 0 && (
          <Hero.Highlights>
            {hero.highlights.map((h) => (
              <Hero.Highlight key={h.title} icon={<Icon name={(isIconName(h.icon) ? h.icon : "leaf") as IconName} size={28} />}>
                <strong>{h.title}</strong>
                {h.text}
              </Hero.Highlight>
            ))}
          </Hero.Highlights>
        )}
      </Hero>

      {categories.length > 0 && (
        <Section labelledBy="cats">
          <Section.Header>
            <Section.Text>
              <Section.Title id="cats">Explora por categorías</Section.Title>
              <Section.Description>Soluciones en madera para exteriores, con información, materiales y servicios de instalación.</Section.Description>
            </Section.Text>
          </Section.Header>
          <Grid cols={3} gap={4}>
            {categories.map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
          </Grid>
        </Section>
      )}

      {featured.length > 0 && (
        <Section tone="alt" labelledBy="featured">
          <Section.Header>
            <Section.Text>
              <Section.Title id="featured">Productos destacados</Section.Title>
              <Section.Description>Precios de ejemplo, IVA incluido. Alcance y plazos se confirman tras el estudio.</Section.Description>
            </Section.Text>
            <Section.Actions>
              <ButtonLink href="/productos" variant="secondary">
                Ver todo el catálogo
              </ButtonLink>
            </Section.Actions>
          </Section.Header>
          <Grid cols={3} gap={4}>
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Grid>
        </Section>
      )}

      {services.length > 0 && (
        <Section labelledBy="services">
          <Section.Header>
            <Section.Text>
              <Section.Title id="services">Servicios</Section.Title>
              <Section.Description>Del asesoramiento a la instalación, con un equipo profesional.</Section.Description>
            </Section.Text>
            <Section.Actions>
              <ButtonLink href="/servicios" variant="secondary">
                Todos los servicios
              </ButtonLink>
            </Section.Actions>
          </Section.Header>
          <Grid cols={3} gap={4}>
            {services.map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </Grid>
        </Section>
      )}

      {projects.length > 0 && (
        <Section tone="alt" labelledBy="projects">
          <Section.Header>
            <Section.Text>
              <Section.Title id="projects">Proyectos</Section.Title>
              <Section.Description>Ejemplos conceptuales de lo que podemos hacer en tu espacio.</Section.Description>
            </Section.Text>
          </Section.Header>
          <Grid cols={3} gap={4}>
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </Grid>
        </Section>
      )}

      {faqs.length > 0 && (
        <Section labelledBy="faq">
          <Section.Header>
            <Section.Text>
              <Section.Title id="faq">Preguntas frecuentes</Section.Title>
            </Section.Text>
          </Section.Header>
          <Accordion>
            {faqs.map((f) => (
              <Accordion.Item key={f.id} title={f.question}>
                {f.answer}
              </Accordion.Item>
            ))}
          </Accordion>
          <FaqJsonLd faqs={faqs} />
        </Section>
      )}

      <Section tone="inverse">
        <Section.Header>
          <Section.Text>
            <Section.Title>¿Hablamos de tu proyecto?</Section.Title>
            <Section.Description>Cuéntanos qué necesitas y te orientamos sin compromiso.</Section.Description>
          </Section.Text>
          <Section.Actions>
            <ButtonLink href="/contacto" size="lg">
              Contacto y presupuesto
            </ButtonLink>
          </Section.Actions>
        </Section.Header>
      </Section>
    </>
  );
}
