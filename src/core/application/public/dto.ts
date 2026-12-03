import type { Price } from "../../domain/shared/price";
import type { LabelValue, Link } from "../../domain/shared/seo";
import type { AVAILABILITY, CONTRACT_MODES } from "../../domain/content/entities";

/**
 * DTO públicos. Se construyen con una lista explícita de campos permitidos
 * (ver projections.ts): nunca se serializa una entidad interna completa.
 */
export interface PublicImage {
  url: string;
  alt: string;
}

export interface PublicSeo {
  title: string;
  description: string;
  canonical: string | null;
  indexable: boolean;
  ogImage: PublicImage | null;
}

type Availability = (typeof AVAILABILITY)[number];
type ContractMode = (typeof CONTRACT_MODES)[number];

export interface PublicCategoryRef {
  id: string;
  slug: string;
  name: string;
}

export interface PublicServiceRef {
  id: string;
  slug: string;
  name: string;
  summary: string;
  image: PublicImage | null;
  price: Price;
}

export interface PublicProjectRef {
  id: string;
  slug: string;
  name: string;
  summary: string;
  conceptual: boolean;
  image: PublicImage | null;
}

export interface PublicVariant {
  id: string;
  name: string;
  attributes: LabelValue[];
  lengths: string[];
  colorHex: string;
  availability: Availability;
  price: Price;
  image: PublicImage | null;
}

export interface PublicProductSummary {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  badge: string;
  category: PublicCategoryRef | null;
  image: PublicImage | null;
  price: Price;
  availability: Availability;
  colors: string[];
  lengths: string[];
  variantCount: number;
  featured: boolean;
}

export interface PublicProduct extends PublicProductSummary {
  description: string;
  applications: string[];
  specs: LabelValue[];
  gallery: PublicImage[];
  variants: PublicVariant[];
  contractModes: ContractMode[];
  canRequestQuote: boolean;
  services: PublicServiceRef[];
  projects: PublicProjectRef[];
  seo: PublicSeo;
  publishedVersion: number;
  publishedAt: string | null;
}

export interface PublicCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: PublicImage | null;
  productCount: number;
  seo: PublicSeo;
}

export interface PublicFamily {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  image: PublicImage | null;
  order: number;
  seo: PublicSeo;
}

export interface PublicService extends PublicServiceRef {
  description: string;
  gallery: PublicImage[];
  includes: string[];
  notIncluded: string[];
  addons: { label: string; price: Price }[];
  estimator: {
    quantityLabel: string;
    minQuantity: number;
    maxQuantity: number;
    minimumAmount: string | null;
    disclaimer: string;
  } | null;
  products: PublicProductSummary[];
  projects: PublicProjectRef[];
  seo: PublicSeo;
  publishedVersion: number;
}

export interface PublicProject extends PublicProjectRef {
  description: string;
  gallery: PublicImage[];
  facts: LabelValue[];
  scope: string[];
  services: PublicServiceRef[];
  products: PublicProductSummary[];
  seo: PublicSeo;
}

export interface PublicFaq {
  id: string;
  question: string;
  answer: string;
  group: string;
}

export interface PublicPage {
  id: string;
  slug: string;
  title: string;
  intro: string;
  sections: { heading: string; body: string; image: PublicImage | null }[];
  seo: PublicSeo;
}

export interface PublicCompany {
  name: string;
  tagline: string;
  description: string;
  logo: PublicImage | null;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  hours: string;
  serviceAreas: { name: string; description: string }[];
  navigation: Link[];
  headerCta: Link;
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: Link;
    secondaryCta: Link;
    image: PublicImage | null;
    highlights: { title: string; text: string; icon: string }[];
  };
  footerNote: string;
  seo: PublicSeo;
}

export interface Facet {
  label: string;
  values: { value: string; count: number }[];
}

export interface Paginated<T> {
  items: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
}

export interface ProductListResult extends Paginated<PublicProductSummary> {
  facets: Facet[];
  sort: ProductSort;
}

export const PRODUCT_SORTS = ["relevance", "name", "price_asc", "price_desc"] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export interface ProductQuery {
  category?: string;
  family?: string;
  q?: string;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
  /** Filtros por atributo real publicado: { Tono: ["Claro"] } */
  attrs?: Record<string, string[]>;
}

export interface Resolved<T> {
  item: T;
  /** Cómo se encontró; si no es "slug" la web debe redirigir al slug vigente. */
  matchedBy: "slug" | "id" | "previous-slug";
}
