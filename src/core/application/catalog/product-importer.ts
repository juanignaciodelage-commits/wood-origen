/**
 * ProductImporter — Importa y sincroniza el catálogo comercial.
 *
 * Requisitos:
 * - Validación previa (dry-run)
 * - Modo actualización segura (sin destruir datos)
 * - Idempotencia (reimportación segura)
 * - Informe de operaciones (creados, actualizados, omitidos, rechazados)
 */

import type { ContentRepository } from "../ports";

export interface ImportOptions {
  dryRun?: boolean;
  mode?: "upsert" | "skip_existing";
  validateOnly?: boolean;
}

export interface ImportProduct {
  id: string;
  collection: "products";
  revision: number;
  status: "draft" | "published" | "archived";
  draft: {
    slug: string;
    name: string;
    tagline?: string;
    description?: string;
    categoryId: string;
    familyId?: string;
    badge?: string;
    applications?: string[];
    specs?: Array<{ label: string; value: string }>;
    heroImageId?: string | null;
    galleryIds?: string[];
    variants?: ImportVariant[];
    published?: boolean;
  };
  published?: Record<string, unknown>;
  publishedRevision?: number;
  publishedVersion?: number;
  publishedAt?: string;
  slugHistory?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ImportVariant {
  id: string;
  name: string;
  attributes?: Array<{ label: string; value: string }>;
  lengths?: string[];
  colorHex?: string;
  availability?: "in_stock" | "made_to_order" | "discontinued";
  price?: {
    kind?: "fixed" | "from" | "range";
    amount: string;
    maximumAmount?: string | null;
    currency: string;
    unit: string;
    taxIncluded?: boolean;
    taxRate?: string;
    validFrom?: string | null;
    validUntil?: string | null;
    conditions?: string;
    indicative?: boolean;
  };
  imageId?: string | null;
  published?: boolean;
  internal?: {
    purchaseCost?: string;
    supplierRef?: string;
  };
}

export interface ImportReport {
  timestamp: string;
  dryRun: boolean;
  source: string;
  summary: {
    total: number;
    created: number;
    updated: number;
    skipped: number;
    rejected: number;
  };
  created: Array<{ id: string; name: string }>;
  updated: Array<{ id: string; name: string; changes: string[] }>;
  skipped: Array<{ id: string; name: string; reason: string }>;
  rejected: Array<{ id: string; error: string }>;
}

export class ProductImporter {
  constructor(private content: ContentRepository) {}

  /**
   * Importa un catálogo desde JSON.
   * Valida antes de guardar. Genera informe de operaciones.
   */
  async import(
    products: Record<string, ImportProduct>,
    options: ImportOptions = {},
  ): Promise<ImportReport> {
    const dryRun = options.dryRun ?? true;
    const mode = options.mode ?? "upsert";
    const validateOnly = options.validateOnly ?? false;

    const report: ImportReport = {
      timestamp: new Date().toISOString(),
      dryRun,
      source: "json_import",
      summary: {
        total: Object.keys(products).length,
        created: 0,
        updated: 0,
        skipped: 0,
        rejected: 0,
      },
      created: [],
      updated: [],
      skipped: [],
      rejected: [],
    };

    // Validar todos antes de hacer cambios
    for (const [id, product] of Object.entries(products)) {
      const validation = this.validateProduct(product);
      if (!validation.valid) {
        report.rejected.push({ id, error: validation.error || "Validación desconocida" });
        report.summary.rejected++;
        continue;
      }
    }

    if (validateOnly || report.summary.rejected > 0 || dryRun) {
      return report;
    }

    // Procesar importación (si validación pasó)
    for (const [id, product] of Object.entries(products)) {
      try {
        const existing = await this.content.get("products", id);

        if (existing && mode === "skip_existing") {
          report.skipped.push({
            id,
            name: product.draft.name,
            reason: "Ya existe (modo skip_existing)",
          });
          report.summary.skipped++;
          continue;
        }

        if (existing) {
          // Actualizar: detectar cambios
          const changes = this.detectChanges(existing, product);
          await this.content.update("products", id, () => product as any);
          report.updated.push({ id, name: product.draft.name, changes });
          report.summary.updated++;
        } else {
          // Crear nuevo mediante update (si no existe, se crea)
          await this.content.update("products", id, (current) => current ?? (product as any));
          report.created.push({ id, name: product.draft.name });
          report.summary.created++;
        }
      } catch (error) {
        report.rejected.push({
          id,
          error: error instanceof Error ? error.message : "Error desconocido",
        });
        report.summary.rejected++;
      }
    }

    return report;
  }

  /**
   * Valida un producto antes de importar.
   */
  private validateProduct(product: ImportProduct): {
    valid: boolean;
    error?: string;
  } {
    if (!product.id) return { valid: false, error: "ID faltante" };
    if (!product.draft.name) return { valid: false, error: "Nombre faltante" };
    if (!product.draft.slug) return { valid: false, error: "Slug faltante" };
    if (!product.draft.categoryId) return { valid: false, error: "CategoryId faltante" };

    if (product.draft.variants) {
      for (const variant of product.draft.variants) {
        if (!variant.id) return { valid: false, error: `Variante sin ID en producto ${product.id}` };
        if (!variant.name) return { valid: false, error: `Variante sin nombre en ${product.id}` };
      }
    }

    return { valid: true };
  }

  /**
   * Detecta qué cambió entre dos versiones.
   */
  private detectChanges(existing: any, incoming: ImportProduct): string[] {
    const changes: string[] = [];

    if (existing.draft?.name !== incoming.draft.name) changes.push("nombre");
    if (existing.draft?.description !== incoming.draft.description) changes.push("descripción");
    if (existing.draft?.tagline !== incoming.draft.tagline) changes.push("tagline");

    const existingVariantIds = new Set(existing.draft?.variants?.map((v: any) => v.id) || []);
    const incomingVariantIds = new Set(incoming.draft.variants?.map((v: any) => v.id) || []);

    if (existingVariantIds.size !== incomingVariantIds.size) {
      changes.push("variantes");
    } else {
      for (const id of existingVariantIds) {
        if (!incomingVariantIds.has(id)) {
          changes.push("variantes");
          break;
        }
      }
    }

    return changes;
  }
}
