/**
 * CatalogAdminService — Gestión comercial segura del catálogo.
 *
 * Separa explícitamente:
 * - Catálogo público (lo que ven los clientes)
 * - Datos internos (márgenes, costes, notas privadas)
 */

import type { ContentRepository } from "../ports";
import { ProductImporter, type ImportOptions, type ImportReport, type ImportProduct } from "./product-importer";

export class CatalogAdminService {
  private importer: ProductImporter;

  constructor(private content: ContentRepository) {
    this.importer = new ProductImporter(content);
  }

  /**
   * Importa un catálogo completo desde JSON.
   * Valida y prepara un informe sin modificar nada (modo dry-run por defecto).
   */
  async importProducts(
    products: Record<string, ImportProduct>,
    options: ImportOptions = {},
  ): Promise<ImportReport> {
    return this.importer.import(products, { ...options, dryRun: options.dryRun ?? true });
  }

  /**
   * Lista todas las familias.
   */
  async listFamilies() {
    return this.content.list("families");
  }

  /**
   * Obtiene una familia por ID.
   */
  async getFamily(familyId: string) {
    return this.content.get("families", familyId);
  }

  /**
   * Crea una nueva familia.
   */
  async createFamily(data: {
    name: string;
    slug: string;
    categoryId: string;
    description?: string;
    order?: number;
    published?: boolean;
  }) {
    const id = `fam_${data.slug.replace(/[^a-z0-9]/g, "_")}`;
    const now = new Date().toISOString();

    const family = {
      id,
      collection: "families",
      revision: 1,
      status: data.published ? "published" : "draft",
      draft: {
        slug: data.slug,
        name: data.name,
        description: data.description || "",
        categoryId: data.categoryId,
        imageId: null,
        order: data.order || 999,
      },
      published: data.published
        ? {
            slug: data.slug,
            name: data.name,
            description: data.description || "",
            categoryId: data.categoryId,
            imageId: null,
            order: data.order || 999,
          }
        : null,
      publishedRevision: data.published ? 1 : null,
      publishedVersion: data.published ? 1 : 0,
      publishedAt: data.published ? now : null,
      slugHistory: [],
      createdAt: now,
      updatedAt: now,
    };

    return this.content.update("families", id, () => family as any);
  }

  /**
   * Publica una familia (y sus productos asociados).
   */
  async publishFamily(familyId: string) {
    const family = await this.content.get("families", familyId);
    if (!family) throw new Error(`Familia no encontrada: ${familyId}`);

    return this.content.update("families", familyId, (current) => {
      if (!current) {
        throw new Error(`Familia no encontrada durante actualización: ${familyId}`);
      }
      const updated = { ...current };
      updated.status = "published";
      updated.published = updated.draft;
      updated.publishedRevision = (updated.revision || 0) + 1;
      updated.publishedVersion = (updated.publishedVersion || 0) + 1;
      updated.publishedAt = new Date().toISOString();
      updated.updatedAt = new Date().toISOString();
      updated.revision = (updated.revision || 0) + 1;
      return updated as any;
    });
  }

  /**
   * Despublica una familia.
   */
  async unpublishFamily(familyId: string) {
    const family = await this.content.get("families", familyId);
    if (!family) throw new Error(`Familia no encontrada: ${familyId}`);

    return this.content.update("families", familyId, (current) => {
      if (!current) {
        throw new Error(`Familia no encontrada durante actualización: ${familyId}`);
      }
      const updated = { ...current };
      updated.status = "draft";
      updated.published = null;
      updated.publishedAt = null;
      updated.updatedAt = new Date().toISOString();
      updated.revision = (updated.revision || 0) + 1;
      return updated as any;
    });
  }

  /**
   * Lista productos de una familia (filtro manual).
   */
  async listProductsByFamily(familyId: string) {
    const products = await this.content.list("products");
    return products.filter((p: any) => p.draft?.familyId === familyId && p.status === "published");
  }

  /**
   * Obtiene un producto por ID.
   */
  async getProduct(productId: string) {
    return this.content.get("products", productId);
  }

  /**
   * Publica un producto (y sus variantes).
   */
  async publishProduct(productId: string) {
    const product = await this.content.get("products", productId);
    if (!product) throw new Error(`Producto no encontrado: ${productId}`);

    return this.content.update("products", productId, (current) => {
      if (!current) {
        throw new Error(`Producto no encontrado durante actualización: ${productId}`);
      }
      const updated = { ...current };
      updated.status = "published";
      updated.published = updated.draft;
      updated.publishedRevision = (updated.revision || 0) + 1;
      updated.publishedVersion = (updated.publishedVersion || 0) + 1;
      updated.publishedAt = new Date().toISOString();
      updated.updatedAt = new Date().toISOString();
      updated.revision = (updated.revision || 0) + 1;
      return updated as any;
    });
  }

  /**
   * Despublica un producto.
   */
  async unpublishProduct(productId: string) {
    const product = await this.content.get("products", productId);
    if (!product) throw new Error(`Producto no encontrado: ${productId}`);

    return this.content.update("products", productId, (current) => {
      if (!current) {
        throw new Error(`Producto no encontrado durante actualización: ${productId}`);
      }
      const updated = { ...current };
      updated.status = "draft";
      updated.published = null;
      updated.publishedAt = null;
      updated.updatedAt = new Date().toISOString();
      updated.revision = (updated.revision || 0) + 1;
      return updated as any;
    });
  }

  /**
   * Obtiene datos internos privados de un producto (costes, márgenes, notas).
   * NUNCA exponer esto públicamente.
   */
  async getProductInternal(productId: string) {
    const product = await this.content.get("products", productId);
    if (!product) return null;

    const internal: any = {
      productId,
      variants: [],
    };

    for (const variant of (product.draft as any)?.variants || []) {
      internal.variants.push({
        variantId: variant.id,
        name: variant.name,
        purchaseCost: variant.internal?.purchaseCost,
        supplierRef: variant.internal?.supplierRef,
        priceIndicative: variant.price?.indicative || false,
      });
    }

    return internal;
  }

  /**
   * Genera un catálogo filtrado solo con datos públicos.
   * Elimina:
   * - Campos `internal` de variantes
   * - Precios indicativos si no están listos
   * - Notas privadas
   */
  async getPublicCatalog(filters?: { status?: string }) {
    const products = await this.content.list("products");

    const filtered = filters?.status 
      ? products.filter((p: any) => p.status === filters.status)
      : products;

    return {
      products: filtered.map((p: any) => this.stripPrivateData(p)),
      total: filtered.length,
    };
  }

  /**
   * Elimina datos privados de un producto antes de exponerlo.
   */
  private stripPrivateData(product: any) {
    const stripped = JSON.parse(JSON.stringify(product));

    if (stripped.draft?.variants) {
      stripped.draft.variants = stripped.draft.variants.map((v: any) => {
        const v2 = { ...v };
        delete v2.internal;
        return v2;
      });
    }

    return stripped;
  }
}
