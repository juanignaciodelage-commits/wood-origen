import type { PublicCompany } from "@/core/application/public/dto";

/** Empresa por defecto cuando aún no hay contenido publicado (p. ej. base de datos vacía). */
export const FALLBACK_COMPANY: PublicCompany = {
  name: "Wood Origen",
  tagline: "Madera para exteriores e interiores",
  description: "",
  logo: null,
  email: "",
  phone: "",
  whatsapp: "",
  address: "",
  hours: "",
  serviceAreas: [],
  navigation: [],
  headerCta: { label: "Contacto", href: "/contacto" },
  hero: {
    eyebrow: "",
    title: "Próximamente",
    subtitle: "Estamos preparando el contenido de la web.",
    primaryCta: { label: "Contacto", href: "/contacto" },
    secondaryCta: { label: "Contacto", href: "/contacto" },
    image: null,
    highlights: [],
  },
  footerNote: "",
  seo: { title: "Wood Origen", description: "", canonical: null, indexable: true, ogImage: null },
};
