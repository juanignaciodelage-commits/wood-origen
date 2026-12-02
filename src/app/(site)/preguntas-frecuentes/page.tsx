import type { Metadata } from "next";
import { Container, Heading, Stack } from "@/ui/primitives";
import { Accordion } from "@/ui/composed/Accordion";
import { FaqJsonLd } from "@/features/site/JsonLd";
import { PageHeader } from "@/features/site/PageHeader";
import { getCatalog } from "@/lib/public";

export const metadata: Metadata = { title: "Preguntas frecuentes", alternates: { canonical: "/preguntas-frecuentes" } };

export default async function FaqPage() {
  const faqs = (await getCatalog()).listFaqs();
  const groups = [...new Set(faqs.map((f) => f.group))];
  return (
    <>
      <PageHeader crumbs={[{ label: "Inicio", href: "/" }, { label: "Preguntas frecuentes" }]} title="Preguntas frecuentes" />
      <Container narrow>
        <Stack gap={6}>
          {groups.map((g) => (
            <Stack key={g} gap={3}>
              <Heading size="sm">{g}</Heading>
              <Accordion>
                {faqs.filter((f) => f.group === g).map((f) => (
                  <Accordion.Item key={f.id} title={f.question}>
                    {f.answer}
                  </Accordion.Item>
                ))}
              </Accordion>
            </Stack>
          ))}
        </Stack>
        <FaqJsonLd faqs={faqs} />
      </Container>
    </>
  );
}
