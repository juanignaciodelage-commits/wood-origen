import type { Metadata } from "next";
import { Container, Grid } from "@/ui/primitives";
import { PageHeader } from "@/features/site/PageHeader";
import { ProjectCard } from "@/features/site/cards";
import { getCatalog } from "@/lib/public";

export const metadata: Metadata = { title: "Proyectos", alternates: { canonical: "/proyectos" } };

export default async function ProjectsPage() {
  const projects = (await getCatalog()).listProjects();
  return (
    <>
      <PageHeader crumbs={[{ label: "Inicio", href: "/" }, { label: "Proyectos" }]} title="Proyectos" lead="Ejemplos de lo que podemos hacer en tu espacio." />
      <Container>
        <Grid cols={3} gap={4}>
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </Grid>
      </Container>
    </>
  );
}
