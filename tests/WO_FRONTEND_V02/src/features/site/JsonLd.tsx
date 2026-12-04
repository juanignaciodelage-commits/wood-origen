import { SITE_URL } from "@/lib/site";
import type { PublicCompany } from "@/core/application/public/dto";

/** JSON-LD solo con datos reales de la empresa (sin ofertas, reseñas ni certificaciones inventadas). */
export function OrganizationJsonLd({ company }: { company: PublicCompany }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: company.name,
    description: company.description || undefined,
    url: SITE_URL,
    email: company.email && !company.email.endsWith(".example") ? company.email : undefined,
    telephone: company.phone && !/600\s*000\s*000/.test(company.phone) ? company.phone : undefined,
    address: company.address ? { "@type": "PostalAddress", streetAddress: company.address } : undefined,
    areaServed: company.serviceAreas.map((a) => a.name),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function FaqJsonLd({ faqs }: { faqs: { question: string; answer: string }[] }) {
  if (faqs.length === 0) return null;
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
