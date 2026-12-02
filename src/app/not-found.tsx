import { ButtonLink, Container, Heading, Stack } from "@/ui/primitives";

export default function NotFound() {
  return (
    <Container>
      <Stack gap={4} align="center">
        <div style={{ height: "var(--space-8)" }} />
        <Heading as="h1" size="lg">
          Página no encontrada
        </Heading>
        <p style={{ color: "var(--color-text-muted)" }}>El contenido que buscas no existe o ya no está disponible.</p>
        <ButtonLink href="/">Volver al inicio</ButtonLink>
        <div style={{ height: "var(--space-8)" }} />
      </Stack>
    </Container>
  );
}
