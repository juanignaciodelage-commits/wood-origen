/**
 * Entidades de la Central de Compras multiproveedor (dominio puro, sin Next ni Prisma).
 */
import type { NormalizedProduct } from "./normalized-product";

export const SYNC_FREQUENCIES = ["manual", "hourly", "daily", "weekly"] as const;
export type SyncFrequency = (typeof SYNC_FREQUENCIES)[number];

export const SUPPLIER_STATUSES = ["active", "paused", "archived"] as const;
export type SupplierStatus = (typeof SUPPLIER_STATUSES)[number];

/** Compatibilidad de lectura de la web del proveedor (se indica siempre con claridad en el Admin). */
export interface SupplierCompatibility {
  status: "compatible" | "needs_adapter" | "blocked" | "tariff_only" | "unknown";
  detail: string;
  checkedAt: string;
}

export interface Supplier {
  id: string;
  slug: string;
  name: string;
  baseUrl: string;
  /** Adaptador que sabe leer este proveedor ("virutalia", "generic"…). */
  adapterKey: string;
  /** Dominios autorizados para PETICIONES. Cualquier otro (incluidas IPs internas) se rechaza. */
  allowedHosts: string[];
  /** Dominios desde los que se muestran fotos (solo referencia en el panel; no se descargan). */
  imageHosts: string[];
  /** URLs de arranque (categorías o fichas). */
  startUrls: string[];
  /** active = se sincroniza; paused = no se sincroniza (se conserva todo); archived = oculto, sin sincronizar y fuera del catálogo. */
  status: SupplierStatus;
  archivedAt: string | null;
  discoveredAt: string | null;
  compatibility: SupplierCompatibility | null;
  /** Automatización: manual | hourly | daily | weekly. */
  syncFrequency: SyncFrequency;
  /** Fotos: solo uso interno salvo autorización expresa del proveedor. */
  showImagesInAdmin: boolean;
  imagesAuthorizedForWeb: boolean;
  notes: string;
  lastSyncAt: string | null;
  lastSyncStatus: SyncRunStatus | null;
  createdAt: string;
  updatedAt: string;
}

/** Categoría descubierta de un proveedor. Clave natural: (supplierId, key). */
export interface SupplierCategory {
  id: string;
  supplierId: string;
  /** Identificador estable: "id:<externo>" si el proveedor lo publica, si no la URL. Evita duplicar slugs distintos de una misma categoría. */
  key: string;
  url: string;
  parentKey: string | null;
  name: string;
  path: string[];
  depth: number;
  kind: "branch" | "leaf" | "unknown";
  /** Productos listados en la página de la categoría (sin entrar en cada ficha). */
  productCount: number | null;
  selected: boolean;
  discoveredAt: string;
  lastSeenAt: string;
  lastSyncAt: string | null;
  lastRunId: string | null;
  lastRunStatus: SyncRunStatus | null;
  createdAt: string;
  updatedAt: string;
}

export const SYNC_RUN_STATUSES = ["running", "paused", "completed", "partial", "failed", "blocked"] as const;
export type SyncRunStatus = (typeof SYNC_RUN_STATUSES)[number];

export type WorkItem =
  | { kind: "category"; url: string; path: string[]; attempts: number; name?: string; externalId?: string | null; parentKey?: string | null }
  | { kind: "product"; url: string; externalId: string; hint: ListingHint; path: string[]; attempts: number };

/** Lo que el listado de una categoría ya sabe de un producto (sin entrar en su ficha). */
export interface ListingHint {
  name: string;
  price: string | null;
  currency: string | null;
  taxIncluded: boolean | null;
  availabilityLabel: string | null;
  imageUrl: string | null;
  originalReference: string | null;
}

export interface SyncCursor {
  queue: WorkItem[];
  visitedCategories: string[];
  /** Fichas ya encoladas/procesadas en esta ejecución (evita repetir un producto presente en varias categorías). */
  seen: string[];
  /** Falso si alguna categoría o ficha falló definitivamente: impide marcar ausentes. */
  coverageComplete: boolean;
  /** Ejecución limitada a URLs/categorías concretas: nunca marca ausentes. */
  scoped: boolean;
  /** Si la ejecución cuenta como sincronización del proveedor (las pruebas manuales por URL no cuentan). */
  countsAsSync?: boolean;
}

export interface SyncChange {
  externalId: string;
  name: string;
  type: "new" | "price_change" | "updated";
  from?: string | null;
  to?: string | null;
}

export interface SyncStats {
  requests: number;
  categoriesVisited: number;
  productsSeen: number;
  created: number;
  updated: number;
  unchanged: number;
  priceChanges: number;
  errors: number;
  retries: number;
  markedAbsent: number;
}

export interface SyncIncident {
  at: string;
  kind: "blocked" | "robots" | "rate_limited" | "unauthorized_domain" | "network" | "parse" | "http" | "timeout";
  url: string | null;
  message: string;
}

export interface SyncRun {
  id: string;
  supplierId: string;
  /** sync = extraer productos; discover = solo descubrir categorías (vista previa). */
  kind?: "sync" | "discover";
  trigger: "manual" | "cron" | "cli";
  status: SyncRunStatus;
  startedAt: string;
  heartbeatAt: string;
  finishedAt: string | null;
  cursor: SyncCursor;
  stats: SyncStats;
  changes: SyncChange[];
  incidents: SyncIncident[];
  /** Cuántas invocaciones (reanudaciones) ha necesitado esta ejecución. */
  invocations: number;
}

export const emptyStats = (): SyncStats => ({
  requests: 0,
  categoriesVisited: 0,
  productsSeen: 0,
  created: 0,
  updated: 0,
  unchanged: 0,
  priceChanges: 0,
  errors: 0,
  retries: 0,
  markedAbsent: 0,
});

export interface ProfessionalCost {
  amount: string;
  currency: string;
  taxIncluded: boolean | null;
  priceUnit: string | null;
  confirmedAt: string;
  confirmedBy: string;
  note: string | null;
}

export type LinkStatus = "unlinked" | "linked";

/** Confirmación humana de unidad / IVA / vigencia de la tarifa de una oferta. */
export interface PriceConfirmation {
  priceUnit: string | null;
  taxIncluded: boolean | null;
  /** La persona ha comprobado que la tarifa publicada sigue vigente. */
  priceVerified: boolean;
  confirmedBy: string;
  confirmedAt: string;
  note: string | null;
}

/** Identificadores INDEPENDIENTES de una oferta: ninguno sustituye a los otros. */
export interface OfferIdentifiers {
  /** Código de la hoja del catálogo maestro (p. ej. VLM-0001). */
  catalogCode: string | null;
  /** Referencia comercial FC del dossier (solo propuesta; se aprueba en el material). */
  fcReference: string | null;
  /** SKU Wood Origen propuesto en un Excel (no se asigna hasta aprobarlo en el material). */
  proposedWoSku: string | null;
  /** Lo que aporta el Excel maestro a esta oferta (referencia, no sustituye a lo publicado por el proveedor). */
  master?: MasterReference | null;
}

/**
 * Instantánea de la fila del Excel maestro vinculada a una oferta. Vive junto a los identificadores (no dentro de `data`)
 * para sobrevivir a las lecturas del scraper, que reescriben `data` cada vez.
 */
export interface MasterReference {
  fileName: string;
  importedAt: string;
  /** Hoja y código de catálogo de origen. */
  sheet: string;
  catalogCode: string | null;
  /** Código del material al que pertenece como alternativa (hoja Ofertas). */
  groupCode: string | null;
  equivalence: string | null;
  availability: string | null;
  /** Precio de REFERENCIA del Excel (no es el publicado ni el coste profesional confirmado). */
  amount: string | null;
  taxIncluded: boolean | null;
  unit: string | null;
  priceState: string | null;
  asOf: string | null;
  family: string | null;
  dossierLink: string | null;
  dossierPage: string | null;
  notes: string | null;
  /** «FAVORITO WO» / Favorito = Sí en el Excel: solo una propuesta, nunca activa el favorito. */
  proposedFavorite: boolean;
}

/** Oferta de un proveedor (un producto de su catálogo). Clave natural: (supplierId, externalId). */
export interface SupplierProduct {
  id: string;
  supplierId: string;
  externalId: string;
  /** Última foto normalizada de lo publicado por el proveedor. */
  data: NormalizedProduct;
  contentHash: string;
  /** active = visto en la última cobertura completa; absent = no apareció en una extracción COMPLETA (nunca se borra). */
  status: "active" | "absent";
  absentSince: string | null;
  firstSeenAt: string;
  lastSeenAt: string;
  lastChangedAt: string;
  lastDetailAt: string | null;
  lastPriceChangeAt: string | null;
  lastRunId: string | null;
  favorite: boolean;
  /** "Disponibilizar": la persona lo ha elegido para usarlo en presupuestos. */
  selectedForQuotes: boolean;
  /** Aprobado para publicarse en la web. Solo una marca: NO publica nada por sí sola. */
  approvedForWeb: boolean;
  canonicalMaterialId: string | null;
  linkStatus: LinkStatus;
  /** Coste profesional confirmado (nunca lo escribe el extractor). */
  professionalCost: ProfessionalCost | null;
  /** live = leído de la web ahora; historic = tarifa antigua (p. ej. 2025); unverified = por confirmar. */
  priceStatus: "live" | "historic" | "unverified";
  priceAsOf: string | null;
  priceConfirmation: PriceConfirmation | null;
  identifiers: OfferIdentifiers;
  origin: "web" | "import";
  createdAt: string;
  updatedAt: string;
}

export interface PriceHistoryEntry {
  id: string;
  supplierProductId: string;
  runId: string | null;
  observedAt: string;
  amount: string | null;
  previousAmount: string | null;
  currency: string | null;
  taxIncluded: boolean | null;
  priceUnit: string | null;
  source: "sync" | "import" | "manual";
}

export const MATERIAL_STATUSES = ["pending_approval", "approved", "archived"] as const;
export type MaterialStatus = (typeof MATERIAL_STATUSES)[number];

/** Material propio Wood Origen: agrupa referencias equivalentes de distintos proveedores (nivel 2). */
export interface CanonicalMaterial {
  id: string;
  name: string;
  /** pending_approval = creado desde una oferta, aún sin validar; approved = ya se puede seleccionar para presupuestar. */
  status: MaterialStatus;
  approvedBy: string | null;
  approvedAt: string | null;
  favorite: boolean;
  selectedForQuotes: boolean;
  /** Borrador de producto web creado desde este material (nivel 3). null = aún no. */
  webProductId: string | null;
  category: string | null;
  unit: string | null;
  notes: string;
  /** SKU Wood Origen: solo se asigna por aprobación explícita. */
  woSku: string | null;
  /** Referencia comercial FC (catálogo maestro). Solo con aprobación. */
  fcReference: string | null;
  skuApprovedBy: string | null;
  skuApprovedAt: string | null;
  /** Precio de venta Wood Origen (decisión interna, nunca viene del proveedor). */
  salePrice: string | null;
  preferredOfferId: string | null;
  createdAt: string;
  updatedAt: string;
}
