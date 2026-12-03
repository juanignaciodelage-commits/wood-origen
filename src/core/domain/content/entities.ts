import { z } from "zod";
import { labelValueSchema, linkSchema, nullableId, seoSchema, slugSchema } from "../shared/seo";
import { priceSchema, type Price } from "../shared/price";

export const ON_REQUEST: Price = {
  kind: "on_request",
  amount: null,
  maximumAmount: null,
  currency: "EUR",
  unit: "unit",
  taxIncluded: null,
  taxRate: null,
  validFrom: null,
  validUntil: null,
  conditions: "",
  indicative: true,
};
const price = priceSchema.default(ON_REQUEST);
const decimalOrNull = z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).nullable().default(null);

export const AVAILABILITY = ["in_stock", "made_to_order", "on_request", "discontinued"] as const;
export const AVAILABILITY_LABEL: Record<(typeof AVAILABILITY)[number], string> = {
  in_stock: "Disponible",
  made_to_order: "Fabricación bajo pedido",
  on_request: "Consultar disponibilidad",
  discontinued: "Descatalogado",
};
export const CONTRACT_MODES = ["supply", "supply_install", "install_only"] as const;
export const CONTRACT_MODE_LABEL: Record<(typeof CONTRACT_MODES)[number], string> = {
  supply: "Solo suministro",
  supply_install: "Suministro e instalación",
  install_only: "Solo instalación",
};

/* ───────────── Category ───────────── */
export const categorySchema = z.object({
  slug: slugSchema,
  name: z.string().min(1).max(80),
  description: z.string().max(400).default(""),
  imageId: nullableId,
  order: z.number().int().default(0),
  seo: seoSchema,
});
export type CategoryData = z.infer<typeof categorySchema>;

/* ───────────── Family (Familia de Productos) ───────────── */
export const familySchema = z.object({
  slug: slugSchema,
  name: z.string().min(1).max(100),
  description: z.string().max(400).default(""),
  categoryId: z.string().min(1, "Categoría obligatoria"),
  imageId: nullableId,
  order: z.number().int().default(0),
  seo: seoSchema,
});
export type FamilyData = z.infer<typeof familySchema>;

/* ───────────── CommercialProduct ───────────── */
export const variantSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  attributes: z.array(labelValueSchema).default([]),
  lengths: z.array(z.string().max(30)).default([]),
  colorHex: z.string().regex(/^(#[0-9a-fA-F]{6})?$/).default(""),
  availability: z.enum(AVAILABILITY).default("on_request"),
  price,
  imageId: nullableId,
  /** Variante autorizada para publicación (independiente del estado del producto). */
  published: z.boolean().default(true),
  /** Solo backend: nunca se proyecta al DTO público. */
  internal: z
    .object({ purchaseCost: decimalOrNull, supplierRef: z.string().default("") })
    .default({ purchaseCost: null, supplierRef: "" }),
});
export type VariantData = z.infer<typeof variantSchema>;

export const productSchema = z.object({
  slug: slugSchema,
  name: z.string().min(1).max(100),
  tagline: z.string().max(200).default(""),
  description: z.string().max(4000).default(""),
  categoryId: z.string().min(1, "Categoría obligatoria"),
  familyId: z.string().nullable().default(null),
  badge: z.string().max(40).default(""),
  applications: z.array(z.string().max(80)).default([]),
  specs: z.array(labelValueSchema).default([]),
  heroImageId: nullableId,
  galleryIds: z.array(z.string()).default([]),
  variants: z.array(variantSchema).default([]),
  serviceIds: z.array(z.string()).default([]),
  availability: z.enum(AVAILABILITY).default("on_request"),
  contractModes: z.array(z.enum(CONTRACT_MODES)).default(["supply"]),
  price,
  featured: z.boolean().default(false),
  enabledForQuoting: z.boolean().default(true),
  seo: seoSchema,
  /** Solo backend. */
  internal: z
    .object({
      internalCode: z.string().default(""),
      supplierName: z.string().default(""),
      supplierRef: z.string().default(""),
      supplierUrl: z.string().default(""),
      purchaseCost: decimalOrNull,
      marginPct: decimalOrNull,
      privateNotes: z.string().default(""),
      internalReviewStatus: z.enum(["pending", "approved", "rejected"]).default("pending"),
      selectedForWeb: z.boolean().default(false),
    })
    .default({
      internalCode: "",
      supplierName: "",
      supplierRef: "",
      supplierUrl: "",
      purchaseCost: null,
      marginPct: null,
      privateNotes: "",
      internalReviewStatus: "pending",
      selectedForWeb: false,
    }),
});
export type ProductData = z.infer<typeof productSchema>;

/* ───────────── Service ───────────── */
export const serviceSchema = z.object({
  slug: slugSchema,
  name: z.string().min(1).max(100),
  summary: z.string().max(300).default(""),
  description: z.string().max(4000).default(""),
  heroImageId: nullableId,
  galleryIds: z.array(z.string()).default([]),
  price,
  includes: z.array(z.string().max(200)).default([]),
  notIncluded: z.array(z.string().max(200)).default([]),
  addons: z.array(z.object({ label: z.string().min(1).max(80), price })).default([]),
  /** Estimador orientativo: cantidad × precio unitario público, con mínimo. */
  estimator: z
    .object({
      enabled: z.boolean().default(false),
      quantityLabel: z.string().default("Superficie"),
      minQuantity: z.number().positive().default(1),
      maxQuantity: z.number().positive().default(500),
      minimumAmount: decimalOrNull,
      disclaimer: z.string().default("Estimación orientativa, sujeta a visita y presupuesto."),
    })
    .default({
      enabled: false,
      quantityLabel: "Superficie",
      minQuantity: 1,
      maxQuantity: 500,
      minimumAmount: null,
      disclaimer: "Estimación orientativa, sujeta a visita y presupuesto.",
    }),
  productIds: z.array(z.string()).default([]),
  order: z.number().int().default(0),
  seo: seoSchema,
  internal: z
    .object({ costPerUnit: decimalOrNull, privateNotes: z.string().default("") })
    .default({ costPerUnit: null, privateNotes: "" }),
});
export type ServiceData = z.infer<typeof serviceSchema>;

/* ───────────── PublicProject ───────────── */
export const projectSchema = z.object({
  slug: slugSchema,
  name: z.string().min(1).max(100),
  summary: z.string().max(300).default(""),
  description: z.string().max(4000).default(""),
  conceptual: z.boolean().default(false),
  heroImageId: nullableId,
  galleryIds: z.array(z.string()).default([]),
  facts: z.array(labelValueSchema).default([]),
  scope: z.array(z.string().max(200)).default([]),
  serviceIds: z.array(z.string()).default([]),
  productIds: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  seo: seoSchema,
  internal: z
    .object({ clientName: z.string().default(""), privateNotes: z.string().default("") })
    .default({ clientName: "", privateNotes: "" }),
});
export type ProjectData = z.infer<typeof projectSchema>;

/* ───────────── FAQ ───────────── */
export const faqSchema = z.object({
  question: z.string().min(1).max(200),
  answer: z.string().min(1).max(2000),
  group: z.string().max(60).default("General"),
  order: z.number().int().default(0),
  featured: z.boolean().default(false),
});
export type FaqData = z.infer<typeof faqSchema>;

/* ───────────── ContentPage ───────────── */
export const pageSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1).max(120),
  intro: z.string().max(400).default(""),
  sections: z
    .array(
      z.object({
        heading: z.string().max(120).default(""),
        body: z.string().max(4000).default(""),
        imageId: nullableId,
      }),
    )
    .default([]),
  seo: seoSchema,
});
export type PageData = z.infer<typeof pageSchema>;

/* ───────────── CompanyProfile (singleton) ───────────── */
export const companySchema = z.object({
  name: z.string().min(1).max(80),
  tagline: z.string().max(120).default(""),
  description: z.string().max(600).default(""),
  logoId: nullableId,
  email: z.string().max(120).default(""),
  phone: z.string().max(40).default(""),
  whatsapp: z.string().max(40).default(""),
  address: z.string().max(200).default(""),
  hours: z.string().max(120).default(""),
  serviceAreas: z
    .array(z.object({ name: z.string().min(1).max(80), description: z.string().max(200).default("") }))
    .default([]),
  navigation: z.array(linkSchema).default([]),
  headerCta: linkSchema.default({ label: "Solicitar estudio", href: "/contacto" }),
  hero: z
    .object({
      eyebrow: z.string().max(80).default(""),
      title: z.string().max(120).default(""),
      subtitle: z.string().max(400).default(""),
      primaryCta: linkSchema.default({ label: "Solicitar presupuesto", href: "/contacto" }),
      secondaryCta: linkSchema.default({ label: "Ver servicios", href: "/servicios" }),
      imageId: nullableId,
      highlights: z
        .array(z.object({ title: z.string().max(60), text: z.string().max(120), icon: z.string().max(20).default("leaf") }))
        .default([]),
    })
    .default({
      eyebrow: "",
      title: "",
      subtitle: "",
      primaryCta: { label: "Solicitar presupuesto", href: "/contacto" },
      secondaryCta: { label: "Ver servicios", href: "/servicios" },
      imageId: null,
      highlights: [],
    }),
  footerNote: z.string().max(300).default(""),
  seo: seoSchema,
});
export type CompanyData = z.infer<typeof companySchema>;
