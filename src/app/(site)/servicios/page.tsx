import type { Metadata } from "next";
import { Container, Grid } from "@/ui/primitives";
import { PageHeader } from "@/features/site/PageHeader";
import { ServiceCard } from "@/features/site/cards";
import { getCatalog } from "@/lib/public";

export const metadata: Metadata = { title: "Servicios", alternates: { canonical: "/servicios" } };

export default async function ServicesPage() {
  const services = (await getCatalog()).listServices();
  return (
    <>
      <PageHeader crumbs={[{ label: "Inicio", href: "/" }, { label: "Servicios" }]} title="Servicios" lead="Instalación, restauración y mantenimiento de madera para exteriores." />
      <Container>
        <Grid cols={3} gap={4}>
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </Grid>
      </Container>
    </>
  );
}
