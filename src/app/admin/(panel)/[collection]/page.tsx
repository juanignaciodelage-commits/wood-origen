import Link from "next/link";
import { notFound } from "next/navigation";
import { COLLECTIONS, isCollectionKey } from "@/core/domain/content/collections";
import { getContainer } from "@/core/infrastructure/container";
import { COLLECTION_UI } from "@/features/admin/field-config";
import { Badge, ButtonLink, Heading, Icon } from "@/ui/primitives";
import { CollectionListClient } from "@/features/admin/CollectionListClient";
import { CollectionTableClient } from "@/features/admin/CollectionTableClient";
import { ProductGalleryClient } from "@/features/admin/ProductGalleryClient";
import styles from "@/features/admin/admin.module.css";

const TONE = { draft: "warning", published: "success", archived: "outline" } as const;
const LABEL = { draft: "Borrador", published: "Publicado", archived: "Archivado" } as const;

export default async function CollectionListPage({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  if (!isCollectionKey(collection) || collection === "company") notFound();
  
  const container = await getContainer();
  const rows = await container.contentAdmin.list(collection);
  const ui = COLLECTION_UI[collection];

  // Contar estados
  const stats = {
    total: rows.length,
    published: rows.filter((r) => r.status === "published").length,
    draft: rows.filter((r) => r.status === "draft").length,
    unpublishedChanges: rows.filter((r) => r.hasUnpublishedChanges).length,
    archived: rows.filter((r) => r.status === "archived").length,
  };

  // Para productos: obtener categorías y familias para filtros
  let categories: Array<{ id: string; name: string }> = [];
  let families: Array<{ id: string; name: string; categoryId: string }> = [];
  if (collection === "products") {
    const allCategories = await container.contentAdmin.list("categories");
    const allFamilies = await container.contentAdmin.list("families");
    categories = allCategories
      .filter((c) => c.status === "published")
      .map((c) => ({ id: c.id, name: c.title }));
    families = allFamilies
      .filter((f) => f.status === "published")
      .map((f) => ({ id: f.id, name: f.title, categoryId: f.id.split("_")[0] || "" }));
  }

  // Enriquecer productos con información de imágenes
  const enrichedRows =
    collection === "products"
      ? rows.map((row) => ({
          ...row,
          heroImageId: (row as any).heroImageId || undefined,
          categoryId: (row as any).categoryId || "",
          familyId: (row as any).familyId || undefined,
          hasImage: !!(row as any).heroImageId,
        }))
      : rows;

  return (
    <>
      <div className={styles.pageHead}>
        <Heading as="h1" size="md">
          {COLLECTIONS[collection].label}
        </Heading>
        <ButtonLink href={`/admin/${collection}/new`}>
          <Icon name="plus" size={16} /> Nueva {ui.singular}
        </ButtonLink>
      </div>

      {/* Estadísticas rápidas */}
      {collection === "products" && (
        <div className={styles.statsGrid}>
          <div className={styles.stat}>
            <div className={styles.statNumber}>{stats.total}</div>
            <div className={styles.statLabel}>Total</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statNumber}>{stats.published}</div>
            <div className={styles.statLabel}>Publicados</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statNumber}>{stats.draft}</div>
            <div className={styles.statLabel}>Borradores</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statNumber}>{stats.unpublishedChanges}</div>
            <div className={styles.statLabel}>Cambios sin publicar</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statNumber}>{enrichedRows.filter((r) => !(r as any).hasImage).length}</div>
            <div className={styles.statLabel}>Sin imagen</div>
          </div>
        </div>
      )}

      {/* Para productos: usar galería visual mejorada */}
      {collection === "products" ? (
        <ProductGalleryClient collection={collection} items={enrichedRows} categories={categories} families={families} />
      ) : (
        <>
          {/* Para otras colecciones: manager de listas tradicional */}
          <CollectionListClient collection={collection} items={rows} />

          {/* Tabla con selección */}
          <CollectionTableClient collection={collection} items={rows} />
        </>
      )}
    </>
  );
}
