import type { CollectionKey } from "@/core/domain/content/collections";
import { AVAILABILITY, AVAILABILITY_LABEL, CONTRACT_MODES, CONTRACT_MODE_LABEL, ON_REQUEST } from "@/core/domain/content/entities";

/**
 * Configuración declarativa de los formularios del CMS.
 * Añadir un campo a una entidad = añadirlo en el schema de dominio + una línea aquí.
 */
export type FieldDef =
  | { type: "section"; label: string }
  | { type: "text" | "textarea" | "number" | "decimal"; name: string; label: string; hint?: string; required?: boolean; rows?: number }
  | { type: "slug"; name: string; label: string; from: string }
  | { type: "select"; name: string; label: string; options: { value: string; label: string }[] }
  | { type: "boolean"; name: string; label: string }
  | { type: "media"; name: string; label: string }
  | { type: "mediaList"; name: string; label: string }
  | { type: "stringList"; name: string; label: string; hint?: string }
  | { type: "relation"; name: string; label: string; collection: CollectionKey; required?: boolean }
  | { type: "relations"; name: string; label: string; collection: CollectionKey }
  | { type: "contractModes"; name: string; label: string }
  | { type: "price"; name: string; label: string }
  | { type: "objectList"; name: string; label: string; itemLabel: string; fields: FieldDef[]; blank: () => Record<string, unknown> };

export interface CollectionUi {
  singular: string;
  fields: FieldDef[];
  blank: () => Record<string, unknown>;
}

const availabilityOptions = AVAILABILITY.map((v) => ({ value: v, label: AVAILABILITY_LABEL[v] }));

const seoFields: FieldDef[] = [
  { type: "section", label: "SEO" },
  { type: "text", name: "seo.title", label: "Título SEO", hint: "Máx. 70 caracteres. Si se deja vacío se usa el nombre." },
  { type: "textarea", name: "seo.description", label: "Descripción SEO", rows: 2, hint: "Máx. 200 caracteres." },
  { type: "text", name: "seo.canonical", label: "URL canónica (opcional)" },
  { type: "media", name: "seo.ogImageId", label: "Imagen Open Graph" },
  { type: "boolean", name: "seo.indexable", label: "Indexable por buscadores" },
];
const blankSeo = () => ({ title: "", description: "", canonical: "", indexable: true, ogImageId: null });
const blankPrice = () => ({ ...ON_REQUEST });
const labelValue: FieldDef[] = [
  { type: "text", name: "label", label: "Etiqueta" },
  { type: "text", name: "value", label: "Valor" },
];

export const COLLECTION_UI: Record<CollectionKey, CollectionUi> = {
  categories: {
    singular: "categoría",
    blank: () => ({ slug: "", name: "", description: "", imageId: null, order: 0, seo: blankSeo() }),
    fields: [
      { type: "text", name: "name", label: "Nombre", required: true },
      { type: "slug", name: "slug", label: "Slug (URL)", from: "name" },
      { type: "textarea", name: "description", label: "Descripción", rows: 3 },
      { type: "media", name: "imageId", label: "Imagen" },
      { type: "number", name: "order", label: "Orden" },
      ...seoFields,
    ],
  },
  families: {
    singular: "familia",
    blank: () => ({ slug: "", name: "", description: "", categoryId: "", order: 0, seo: blankSeo() }),
    fields: [
      { type: "text", name: "name", label: "Nombre", required: true },
      { type: "slug", name: "slug", label: "Slug (URL)", from: "name" },
      { type: "relation", name: "categoryId", label: "Categoría padre", collection: "categories", required: true },
      { type: "textarea", name: "description", label: "Descripción", rows: 3 },
      { type: "number", name: "order", label: "Orden" },
      ...seoFields,
    ],
  },
  products: {
    singular: "producto",
    blank: () => ({
      slug: "", name: "", tagline: "", description: "", categoryId: "", familyId: null, badge: "", applications: [], specs: [], heroImageId: null, galleryIds: [],
      variants: [], serviceIds: [], availability: "on_request", contractModes: ["supply"], price: blankPrice(), featured: false, enabledForQuoting: true,
      seo: blankSeo(),
      internal: { internalCode: "", supplierName: "", supplierRef: "", supplierUrl: "", purchaseCost: null, marginPct: null, privateNotes: "", internalReviewStatus: "pending", selectedForWeb: false },
    }),
    fields: [
      { type: "section", label: "Contenido público" },
      { type: "text", name: "name", label: "Nombre", required: true },
      { type: "slug", name: "slug", label: "Slug (URL)", from: "name" },
      { type: "relation", name: "categoryId", label: "Categoría", collection: "categories", required: true },
      { type: "relation", name: "familyId", label: "Familia (opcional)", collection: "families" },
      { type: "text", name: "tagline", label: "Frase corta" },
      { type: "textarea", name: "description", label: "Descripción", rows: 5 },
      { type: "text", name: "badge", label: "Etiqueta (ej. Madera natural)" },
      { type: "stringList", name: "applications", label: "Aplicaciones", hint: "Una por línea" },
      { type: "objectList", name: "specs", label: "Especificaciones verificadas", itemLabel: "especificación", fields: labelValue, blank: () => ({ label: "", value: "" }) },
      { type: "section", label: "Imágenes" },
      { type: "media", name: "heroImageId", label: "Imagen principal" },
      { type: "mediaList", name: "galleryIds", label: "Galería" },
      { type: "section", label: "Comercial" },
      { type: "select", name: "availability", label: "Disponibilidad", options: availabilityOptions },
      { type: "contractModes", name: "contractModes", label: "Modalidades de contratación" },
      { type: "price", name: "price", label: "Precio público" },
      { type: "boolean", name: "featured", label: "Destacado en portada" },
      { type: "boolean", name: "enabledForQuoting", label: "Admite solicitudes de presupuesto" },
      { type: "relations", name: "serviceIds", label: "Servicios relacionados", collection: "services" },
      { type: "section", label: "Variantes" },
      {
        type: "objectList",
        name: "variants",
        label: "Variantes",
        itemLabel: "variante",
        blank: () => ({
          id: `var_${Math.random().toString(36).slice(2, 10)}`, name: "", attributes: [], lengths: [], colorHex: "", availability: "on_request",
          price: blankPrice(), imageId: null, published: true, internal: { purchaseCost: null, supplierRef: "" },
        }),
        fields: [
          { type: "text", name: "name", label: "Nombre" },
          { type: "text", name: "colorHex", label: "Color (#RRGGBB)" },
          { type: "stringList", name: "lengths", label: "Largos disponibles", hint: "Uno por línea (ej. 2,40 m)" },
          { type: "objectList", name: "attributes", label: "Atributos (se usan como filtros)", itemLabel: "atributo", fields: labelValue, blank: () => ({ label: "", value: "" }) },
          { type: "select", name: "availability", label: "Disponibilidad", options: availabilityOptions },
          { type: "price", name: "price", label: "Precio de la variante" },
          { type: "media", name: "imageId", label: "Imagen" },
          { type: "boolean", name: "published", label: "Autorizada para publicación" },
          { type: "decimal", name: "internal.purchaseCost", label: "🔒 Coste de compra (interno)" },
          { type: "text", name: "internal.supplierRef", label: "🔒 Ref. proveedor (interna)" },
        ],
      },
      ...seoFields,
      { type: "section", label: "🔒 Datos internos (nunca se publican)" },
      { type: "text", name: "internal.internalCode", label: "Código interno" },
      { type: "text", name: "internal.supplierName", label: "Proveedor" },
      { type: "text", name: "internal.supplierRef", label: "Referencia del proveedor" },
      { type: "text", name: "internal.supplierUrl", label: "URL de origen" },
      { type: "decimal", name: "internal.purchaseCost", label: "Coste de compra (€)" },
      { type: "decimal", name: "internal.marginPct", label: "Margen (%)" },
      { type: "select", name: "internal.internalReviewStatus", label: "Revisión interna", options: [{ value: "pending", label: "Pendiente" }, { value: "approved", label: "Aprobado" }, { value: "rejected", label: "Rechazado" }] },
      { type: "boolean", name: "internal.selectedForWeb", label: "Seleccionado para la web (no equivale a publicado)" },
      { type: "textarea", name: "internal.privateNotes", label: "Notas privadas", rows: 3 },
    ],
  },
  services: {
    singular: "servicio",
    blank: () => ({
      slug: "", name: "", summary: "", description: "", heroImageId: null, galleryIds: [], price: blankPrice(), includes: [], notIncluded: [], addons: [],
      estimator: { enabled: false, quantityLabel: "Superficie (m²)", minQuantity: 1, maxQuantity: 500, minimumAmount: null, disclaimer: "Estimación orientativa, sujeta a visita y presupuesto." },
      productIds: [], order: 0, seo: blankSeo(), internal: { costPerUnit: null, privateNotes: "" },
    }),
    fields: [
      { type: "text", name: "name", label: "Nombre", required: true },
      { type: "slug", name: "slug", label: "Slug (URL)", from: "name" },
      { type: "textarea", name: "summary", label: "Resumen", rows: 2 },
      { type: "textarea", name: "description", label: "Descripción", rows: 5 },
      { type: "media", name: "heroImageId", label: "Imagen principal" },
      { type: "mediaList", name: "galleryIds", label: "Galería" },
      { type: "number", name: "order", label: "Orden" },
      { type: "price", name: "price", label: "Precio público" },
      { type: "stringList", name: "includes", label: "Qué incluye", hint: "Uno por línea" },
      { type: "stringList", name: "notIncluded", label: "Qué comprobar / no incluye", hint: "Uno por línea" },
      { type: "objectList", name: "addons", label: "Complementos", itemLabel: "complemento", blank: () => ({ label: "", price: blankPrice() }), fields: [{ type: "text", name: "label", label: "Nombre" }, { type: "price", name: "price", label: "Precio" }] },
      { type: "section", label: "Estimador orientativo" },
      { type: "boolean", name: "estimator.enabled", label: "Activar estimador" },
      { type: "text", name: "estimator.quantityLabel", label: "Etiqueta de cantidad" },
      { type: "number", name: "estimator.minQuantity", label: "Cantidad mínima" },
      { type: "number", name: "estimator.maxQuantity", label: "Cantidad máxima" },
      { type: "decimal", name: "estimator.minimumAmount", label: "Importe mínimo (€)" },
      { type: "text", name: "estimator.disclaimer", label: "Aviso legal" },
      { type: "relations", name: "productIds", label: "Productos relacionados", collection: "products" },
      ...seoFields,
      { type: "section", label: "🔒 Datos internos" },
      { type: "decimal", name: "internal.costPerUnit", label: "Coste interno por unidad (€)" },
      { type: "textarea", name: "internal.privateNotes", label: "Notas privadas", rows: 3 },
    ],
  },
  projects: {
    singular: "proyecto",
    blank: () => ({ slug: "", name: "", summary: "", description: "", conceptual: false, heroImageId: null, galleryIds: [], facts: [], scope: [], serviceIds: [], productIds: [], featured: false, seo: blankSeo(), internal: { clientName: "", privateNotes: "" } }),
    fields: [
      { type: "text", name: "name", label: "Nombre", required: true },
      { type: "slug", name: "slug", label: "Slug (URL)", from: "name" },
      { type: "textarea", name: "summary", label: "Resumen", rows: 2 },
      { type: "textarea", name: "description", label: "Descripción", rows: 5 },
      { type: "boolean", name: "conceptual", label: "Proyecto conceptual (no real)" },
      { type: "boolean", name: "featured", label: "Destacado en portada" },
      { type: "media", name: "heroImageId", label: "Imagen principal" },
      { type: "mediaList", name: "galleryIds", label: "Galería" },
      { type: "objectList", name: "facts", label: "Ficha del proyecto", itemLabel: "dato", fields: labelValue, blank: () => ({ label: "", value: "" }) },
      { type: "stringList", name: "scope", label: "Alcance de nuestro trabajo", hint: "Uno por línea" },
      { type: "relations", name: "serviceIds", label: "Servicios", collection: "services" },
      { type: "relations", name: "productIds", label: "Productos", collection: "products" },
      ...seoFields,
      { type: "section", label: "🔒 Datos internos" },
      { type: "text", name: "internal.clientName", label: "Cliente" },
      { type: "textarea", name: "internal.privateNotes", label: "Notas privadas", rows: 3 },
    ],
  },
  faqs: {
    singular: "pregunta",
    blank: () => ({ question: "", answer: "", group: "General", order: 0, featured: false }),
    fields: [
      { type: "text", name: "question", label: "Pregunta", required: true },
      { type: "textarea", name: "answer", label: "Respuesta", rows: 4 },
      { type: "text", name: "group", label: "Grupo" },
      { type: "number", name: "order", label: "Orden" },
      { type: "boolean", name: "featured", label: "Mostrar en portada" },
    ],
  },
  pages: {
    singular: "página",
    blank: () => ({ slug: "", title: "", intro: "", sections: [], seo: blankSeo() }),
    fields: [
      { type: "text", name: "title", label: "Título", required: true },
      { type: "slug", name: "slug", label: "Slug (URL: /p/slug)", from: "title" },
      { type: "textarea", name: "intro", label: "Introducción", rows: 2 },
      { type: "objectList", name: "sections", label: "Secciones", itemLabel: "sección", blank: () => ({ heading: "", body: "", imageId: null }), fields: [{ type: "text", name: "heading", label: "Encabezado" }, { type: "textarea", name: "body", label: "Texto", rows: 5 }, { type: "media", name: "imageId", label: "Imagen" }] },
      ...seoFields,
    ],
  },
  company: {
    singular: "empresa",
    blank: () => ({}),
    fields: [
      { type: "section", label: "Empresa" },
      { type: "text", name: "name", label: "Nombre", required: true },
      { type: "text", name: "tagline", label: "Eslogan" },
      { type: "textarea", name: "description", label: "Descripción", rows: 3 },
      { type: "media", name: "logoId", label: "Logo" },
      { type: "text", name: "email", label: "Email" },
      { type: "text", name: "phone", label: "Teléfono" },
      { type: "text", name: "whatsapp", label: "WhatsApp (con prefijo)" },
      { type: "text", name: "address", label: "Dirección / zona" },
      { type: "text", name: "hours", label: "Horario" },
      { type: "objectList", name: "serviceAreas", label: "Zonas de servicio", itemLabel: "zona", blank: () => ({ name: "", description: "" }), fields: [{ type: "text", name: "name", label: "Zona" }, { type: "text", name: "description", label: "Descripción" }] },
      { type: "section", label: "Navegación" },
      { type: "objectList", name: "navigation", label: "Menú principal", itemLabel: "enlace", blank: () => ({ label: "", href: "/" }), fields: [{ type: "text", name: "label", label: "Texto" }, { type: "text", name: "href", label: "Enlace" }] },
      { type: "text", name: "headerCta.label", label: "Botón de cabecera · texto" },
      { type: "text", name: "headerCta.href", label: "Botón de cabecera · enlace" },
      { type: "section", label: "Portada (hero)" },
      { type: "text", name: "hero.eyebrow", label: "Sobretítulo" },
      { type: "text", name: "hero.title", label: "Título" },
      { type: "textarea", name: "hero.subtitle", label: "Subtítulo", rows: 3 },
      { type: "media", name: "hero.imageId", label: "Imagen de fondo" },
      { type: "text", name: "hero.primaryCta.label", label: "Botón principal · texto" },
      { type: "text", name: "hero.primaryCta.href", label: "Botón principal · enlace" },
      { type: "text", name: "hero.secondaryCta.label", label: "Botón secundario · texto" },
      { type: "text", name: "hero.secondaryCta.href", label: "Botón secundario · enlace" },
      { type: "objectList", name: "hero.highlights", label: "Puntos destacados", itemLabel: "punto", blank: () => ({ title: "", text: "", icon: "leaf" }), fields: [{ type: "text", name: "title", label: "Título" }, { type: "text", name: "text", label: "Texto" }, { type: "select", name: "icon", label: "Icono", options: ["leaf", "layers", "tools", "shield", "phone", "chat"].map((v) => ({ value: v, label: v })) }] },
      { type: "text", name: "footerNote", label: "Nota del pie de página" },
      ...seoFields,
    ],
  },
};

export const CONTRACT_OPTIONS = CONTRACT_MODES.map((v) => ({ value: v, label: CONTRACT_MODE_LABEL[v] }));
