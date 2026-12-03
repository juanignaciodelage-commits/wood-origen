import type { ZodType } from "zod";
import {
  categorySchema,
  companySchema,
  familySchema,
  faqSchema,
  pageSchema,
  productSchema,
  projectSchema,
  serviceSchema,
  type CategoryData,
  type CompanyData,
  type FamilyData,
  type FaqData,
  type PageData,
  type ProductData,
  type ProjectData,
  type ServiceData,
} from "./entities";

export const COLLECTION_KEYS = ["categories", "families", "products", "services", "projects", "faqs", "pages", "company"] as const;
export type CollectionKey = (typeof COLLECTION_KEYS)[number];

export type PublicationStatus = "draft" | "published" | "archived";

/**
 * Registro versionado. `draft` es lo que edita el admin; `published` es la
 * instantánea inmutable que consume el público. Editar un borrador nunca
 * altera `published`.
 */
export interface ContentRecord<T = unknown> {
  id: string;
  collection: CollectionKey;
  /** Se incrementa en cada cambio de borrador (control de concurrencia optimista). */
  revision: number;
  status: PublicationStatus;
  draft: T;
  published: T | null;
  publishedRevision: number | null;
  publishedVersion: number;
  publishedAt: string | null;
  slugHistory: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RelationRef {
  collection: CollectionKey;
  ids: string[];
  label: string;
  /** Si es true, retirar el destino mientras exista contenido publicado que lo referencia queda bloqueado. */
  required?: boolean;
}

export interface CollectionDefinition<T = unknown> {
  key: CollectionKey;
  label: string;
  idPrefix: string;
  singleton?: boolean;
  schema: ZodType<T>;
  slugOf?: (data: T) => string;
  titleOf: (data: T) => string;
  /** Relaciones que deben estar publicadas para poder publicar este contenido. */
  relations: (data: T) => RelationRef[];
  mediaIds: (data: T) => string[];
  /** Reglas adicionales de publicación (más estrictas que guardar un borrador). */
  publishIssues: (data: T) => string[];
}

const compact = (...ids: (string | null | undefined)[]) => ids.filter((x): x is string => !!x);

const categories: CollectionDefinition<CategoryData> = {
  key: "categories",
  label: "Categorías",
  idPrefix: "cat",
  schema: categorySchema as ZodType<CategoryData>,
  slugOf: (d) => d.slug,
  titleOf: (d) => d.name,
  relations: () => [],
  mediaIds: (d) => compact(d.imageId, d.seo.ogImageId),
  publishIssues: (d) => (d.description ? [] : ["La descripción es obligatoria para publicar"]),
};

const families: CollectionDefinition<FamilyData> = {
  key: "families",
  label: "Familias",
  idPrefix: "fam",
  schema: familySchema as ZodType<FamilyData>,
  slugOf: (d) => d.slug,
  titleOf: (d) => d.name,
  relations: (d) => [
    { collection: "categories", ids: [d.categoryId], label: "Categoría", required: true },
  ],
  mediaIds: (d) => compact(d.imageId, d.seo.ogImageId),
  publishIssues: (d) => (d.description ? [] : ["La descripción es obligatoria para publicar"]),
};

const products: CollectionDefinition<ProductData> = {
  key: "products",
  label: "Productos",
  idPrefix: "prd",
  schema: productSchema as ZodType<ProductData>,
  slugOf: (d) => d.slug,
  titleOf: (d) => d.name,
  relations: (d) => {
    const rels: RelationRef[] = [
      { collection: "categories", ids: [d.categoryId], label: "Categoría", required: true },
      { collection: "services", ids: d.serviceIds, label: "Servicios" },
    ];
    if (d.familyId) {
      rels.push({ collection: "families", ids: [d.familyId], label: "Familia" });
    }
    return rels;
  },
  mediaIds: (d) =>
    compact(d.heroImageId, d.seo.ogImageId, ...d.galleryIds, ...d.variants.map((v) => v.imageId)),
  publishIssues: (d) => {
    const issues: string[] = [];
    if (!d.description) issues.push("La descripción es obligatoria para publicar");
    if (d.variants.length > 0 && !d.variants.some((v) => v.published)) {
      issues.push("Hay variantes pero ninguna está autorizada para publicación");
    }
    const ids = d.variants.map((v) => v.id);
    if (new Set(ids).size !== ids.length) issues.push("IDs de variante duplicados");
    return issues;
  },
};

const services: CollectionDefinition<ServiceData> = {
  key: "services",
  label: "Servicios",
  idPrefix: "srv",
  schema: serviceSchema as ZodType<ServiceData>,
  slugOf: (d) => d.slug,
  titleOf: (d) => d.name,
  relations: (d) => [{ collection: "products", ids: d.productIds, label: "Productos" }],
  mediaIds: (d) => compact(d.heroImageId, d.seo.ogImageId, ...d.galleryIds),
  publishIssues: (d) => {
    const issues: string[] = [];
    if (!d.summary) issues.push("El resumen es obligatorio para publicar");
    if (d.estimator.enabled && !(d.price.kind !== "on_request" && d.price.amount)) {
      issues.push("El estimador requiere un precio público con importe");
    }
    return issues;
  },
};

const projects: CollectionDefinition<ProjectData> = {
  key: "projects",
  label: "Proyectos",
  idPrefix: "prj",
  schema: projectSchema as ZodType<ProjectData>,
  slugOf: (d) => d.slug,
  titleOf: (d) => d.name,
  relations: (d) => [
    { collection: "services", ids: d.serviceIds, label: "Servicios" },
    { collection: "products", ids: d.productIds, label: "Productos" },
  ],
  mediaIds: (d) => compact(d.heroImageId, d.seo.ogImageId, ...d.galleryIds),
  publishIssues: (d) => (d.summary ? [] : ["El resumen es obligatorio para publicar"]),
};

const faqs: CollectionDefinition<FaqData> = {
  key: "faqs",
  label: "Preguntas frecuentes",
  idPrefix: "faq",
  schema: faqSchema as ZodType<FaqData>,
  titleOf: (d) => d.question,
  relations: () => [],
  mediaIds: () => [],
  publishIssues: () => [],
};

const pages: CollectionDefinition<PageData> = {
  key: "pages",
  label: "Páginas",
  idPrefix: "pag",
  schema: pageSchema as ZodType<PageData>,
  slugOf: (d) => d.slug,
  titleOf: (d) => d.title,
  relations: () => [],
  mediaIds: (d) => compact(d.seo.ogImageId, ...d.sections.map((s) => s.imageId)),
  publishIssues: () => [],
};

export const COMPANY_ID = "company";
const company: CollectionDefinition<CompanyData> = {
  key: "company",
  label: "Empresa y portada",
  idPrefix: "cmp",
  singleton: true,
  schema: companySchema as ZodType<CompanyData>,
  titleOf: (d) => d.name,
  relations: () => [],
  mediaIds: (d) => compact(d.logoId, d.hero.imageId, d.seo.ogImageId),
  publishIssues: () => [],
};

export const COLLECTIONS = {
  categories,
  families,
  products,
  services,
  projects,
  faqs,
  pages,
  company,
} as { [K in CollectionKey]: CollectionDefinition<any> };

export function isCollectionKey(value: string): value is CollectionKey {
  return (COLLECTION_KEYS as readonly string[]).includes(value);
}
