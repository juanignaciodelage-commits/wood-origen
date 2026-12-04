"use client";

import { useState, useMemo, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { RecordSummary } from "@/core/application/admin/content-admin-service";
import { Badge, Button, Icon, Notice } from "@/ui/primitives";
import { Field } from "@/ui/primitives/Field";
import { ProductSheet } from "./ProductSheet";
import styles from "./admin.module.css";

type ViewMode = "gallery" | "table";
type FilterOption = "todos" | "sin-imagen" | "publicados" | "borradores";

interface ProductWithImage extends RecordSummary {
  heroImageId?: string;
  categoryId?: string;
  familyId?: string;
  hasImage?: boolean;
}

interface ProductGalleryClientProps {
  collection: string;
  items: ProductWithImage[];
  categories?: Array<{ id: string; name: string }>;
  families?: Array<{ id: string; name: string; categoryId: string }>;
}

export function ProductGalleryClient({
  collection,
  items,
  categories = [],
  families = [],
}: ProductGalleryClientProps) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>("gallery");
  const [filterMode, setFilterMode] = useState<FilterOption>("todos");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedFamily, setSelectedFamily] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [previewAction, setPreviewAction] = useState<"publish" | "unpublish" | "archive" | null>(null);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      // Filtro por estado/imagen
      if (filterMode === "sin-imagen" && item.hasImage) return false;
      if (filterMode === "publicados" && item.status !== "published") return false;
      if (filterMode === "borradores" && item.status !== "draft") return false;

      // Filtro por categoría
      if (selectedCategory && item.categoryId !== selectedCategory) return false;

      // Filtro por familia
      if (selectedFamily && item.familyId !== selectedFamily) return false;

      return true;
    });
  }, [items, filterMode, selectedCategory, selectedFamily]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (selectedIds.size === filtered.length && filtered.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((i) => i.id)));
    }
  }, [filtered, selectedIds.size]);

  const handlePreview = useCallback(
    (action: "publish" | "unpublish" | "archive") => {
      if (selectedIds.size === 0) return;
      setPreviewAction(action);
      setPreviewMode(true);
    },
    [selectedIds.size]
  );

  const handleConfirmAction = useCallback(async () => {
    if (!previewAction || selectedIds.size === 0) return;

    setLoading(true);
    setMessage(null);
    setPreviewMode(false);

    try {
      const response = await fetch("/admin/api/bulk-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: previewAction,
          collection,
          productIds: Array.from(selectedIds),
        }),
      });

      const data = await response.json();

      if (response.ok && data.successful > 0) {
        setMessage({
          type: "success",
          text: `${data.successful}/${data.total} productos ${previewAction === "publish" ? "publicados" : previewAction === "unpublish" ? "retirados" : "archivados"}`,
        });
        setSelectedIds(new Set());
        setTimeout(() => window.location.reload(), 1500);
      } else if (data.results && typeof data.results === "object") {
        const titleOf = (id: string) => items.find((p) => p.id === id)?.title ?? id;
        const errors = Object.entries(data.results as Record<string, { success: boolean; error?: string }>)
          .filter(([, r]) => !r.success)
          .map(([id, r]) => `«${titleOf(id)}»: ${r.error || "Error desconocido"}`)
          .slice(0, 5);
        setMessage({
          type: "error",
          text: `${data.successful}/${data.total} completados. ${errors.join(" · ")}`,
        });
      } else {
        setMessage({
          type: "error",
          text: data.message || "Error al procesar la acción",
        });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: `Error: ${err instanceof Error ? err.message : "desconocido"}`,
      });
    } finally {
      setLoading(false);
    }
  }, [previewAction, selectedIds, collection, items]);

  const getFilterLabel = (filter: FilterOption) => {
    switch (filter) {
      case "sin-imagen":
        return `Sin imagen (${items.filter((i) => !i.hasImage).length})`;
      case "publicados":
        return `Publicados (${items.filter((i) => i.status === "published").length})`;
      case "borradores":
        return `Borradores (${items.filter((i) => i.status === "draft").length})`;
      default:
        return `Todos (${items.length})`;
    }
  };

  return (
    <div className={styles.galleryContainer}>
      {/* Controles superiores */}
      <div className={styles.galleryControls}>
        <div className={styles.filterSection}>
          <Field>
            <Field.Label>Filtrar por estado/imagen</Field.Label>
            <div className={styles.filterButtons}>
              {(["todos", "sin-imagen", "publicados", "borradores"] as FilterOption[]).map((f) => (
                <button
                  key={f}
                  className={`${styles.filterButton} ${filterMode === f ? styles.active : ""}`}
                  onClick={() => setFilterMode(f)}
                >
                  {getFilterLabel(f)}
                </button>
              ))}
            </div>
          </Field>

          {categories.length > 0 && (
            <Field>
              <Field.Label>Categoría</Field.Label>
              <Field.Select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedFamily("");
                }}
              >
                <option value="">Todas</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Field.Select>
            </Field>
          )}

          {families.length > 0 && selectedCategory && (
            <Field>
              <Field.Label>Familia</Field.Label>
              <Field.Select value={selectedFamily} onChange={(e) => setSelectedFamily(e.target.value)}>
                <option value="">Todas</option>
                {families
                  .filter((f) => f.categoryId === selectedCategory)
                  .map((fam) => (
                    <option key={fam.id} value={fam.id}>
                      {fam.name}
                    </option>
                  ))}
              </Field.Select>
            </Field>
          )}
        </div>

        <div className={styles.viewToggle}>
          <button
            className={`${styles.viewButton} ${viewMode === "gallery" ? styles.active : ""}`}
            onClick={() => setViewMode("gallery")}
            title="Vista de galería"
          >
            <Icon name="layers" size={16} /> Galería
          </button>
          <button
            className={`${styles.viewButton} ${viewMode === "table" ? styles.active : ""}`}
            onClick={() => setViewMode("table")}
            title="Vista de tabla"
          >
            <Icon name="menu" size={16} /> Tabla
          </button>
        </div>
      </div>

      {message && <Notice tone={message.type === "error" ? "danger" : "success"}>{message.text}</Notice>}

      {/* Vista de galería */}
      {viewMode === "gallery" && (
        <>
          <div className={styles.selectionBar}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={selectedIds.size > 0 && selectedIds.size === filtered.length}
                onChange={toggleSelectAll}
                disabled={filtered.length === 0}
              />
              Seleccionar {filtered.length > 0 ? "todos" : ""} ({selectedIds.size})
            </label>
          </div>

          <div className={styles.productGallery}>
            {filtered.map((product) => (
              <div key={product.id} className={styles.productCard}>
                <label className={styles.checkboxOverlay}>
                  <input
                    type="checkbox"
                    checked={selectedIds.has(product.id)}
                    onChange={() => toggleSelect(product.id)}
                  />
                </label>

                <div className={`${styles.productImage} ${styles.clickable}`} onClick={() => setSheetId(product.id)} role="button" tabIndex={0} aria-label={`Abrir ficha de ${product.title}`} onKeyDown={(e) => e.key === "Enter" && setSheetId(product.id)}>
                  {product.hasImage && product.heroImageId ? (
                    <Image
                      src={`/api/v1/media/${product.heroImageId}`}
                      alt={product.title}
                      width={300}
                      height={300}
                      style={{ objectFit: "cover", width: "100%", height: "100%" }}
                    />
                  ) : (
                    <div className={styles.noImage}>
                      <Icon name="image" size={48} />
                      <p>Sin imagen</p>
                    </div>
                  )}
                </div>

                <div className={`${styles.productInfo} ${styles.clickable}`} onClick={() => setSheetId(product.id)}>
                  <h4>{product.title}</h4>
                  <p className={styles.slug}>{product.slug}</p>
                  {product.priceLabel && <p className={styles.priceTag}>{product.priceLabel}</p>}
                  <div className={styles.badges}>
                    <Badge tone={product.status === "published" ? "success" : "warning"}>
                      {product.status === "published" ? "Publicado" : "Borrador"}
                    </Badge>
                    {product.hasUnpublishedChanges && <Badge tone="warning">Cambios</Badge>}
                    {!product.hasImage && <Badge tone="danger">Sin imagen</Badge>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className={styles.emptyState}>
              <Icon name="inbox" size={48} />
              <p>No hay productos que mostrar con estos filtros</p>
            </div>
          )}
        </>
      )}

      {/* Vista de tabla */}
      {viewMode === "table" && (
        <>
          <div className={styles.selectionBar}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={selectedIds.size > 0 && selectedIds.size === filtered.length}
                onChange={toggleSelectAll}
                disabled={filtered.length === 0}
              />
              Seleccionar {filtered.length > 0 ? "todos" : ""} ({selectedIds.size})
            </label>
          </div>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selectedIds.size > 0 && selectedIds.size === filtered.length}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th>Producto</th>
                <th>Estado</th>
                <th>Imagen</th>
                <th>Cambios</th>
                <th>Actualizado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.has(product.id)}
                      onChange={() => toggleSelect(product.id)}
                    />
                  </td>
                  <td className={styles.clickable} onClick={() => setSheetId(product.id)}>
                    <strong>{product.title}</strong>
                    <div style={{ fontSize: "0.85em", color: "var(--color-text-muted)" }}>
                      {product.slug}
                    </div>
                  </td>
                  <td>
                    <Badge tone={product.status === "published" ? "success" : "warning"}>
                      {product.status === "published" ? "Publicado" : "Borrador"}
                    </Badge>
                  </td>
                  <td>
                    {product.hasImage ? (
                      <span style={{ color: "var(--color-success)" }}>✓ Sí</span>
                    ) : (
                      <span style={{ color: "var(--color-danger)" }}>✗ No</span>
                    )}
                  </td>
                  <td>{product.hasUnpublishedChanges ? "Sí" : "—"}</td>
                  <td style={{ fontSize: "0.85em", color: "var(--color-text-muted)" }}>
                    {new Date(product.updatedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className={styles.emptyState}>
              <Icon name="inbox" size={48} />
              <p>No hay productos que mostrar con estos filtros</p>
            </div>
          )}
        </>
      )}

      {/* Barra de acciones masivas */}
      {selectedIds.size > 0 && (
        <div className={styles.bulkBar}>
          <span>{selectedIds.size} seleccionado(s)</span>
          <div className={styles.bulkActions}>
            <Button
              disabled={loading}
              onClick={() => handlePreview("publish")}
              variant="primary"
            >
              <Icon name="check" size={14} /> Publicar
            </Button>
            <Button
              disabled={loading}
              onClick={() => handlePreview("unpublish")}
              variant="ghost"
            >
              <Icon name="eye" size={14} /> Retirar
            </Button>
            <Button
              disabled={loading}
              onClick={() => handlePreview("archive")}
              variant="ghost"
            >
              <Icon name="close" size={14} /> Archivar
            </Button>
            <Button
              disabled={loading}
              onClick={() => setSelectedIds(new Set())}
              variant="ghost"
            >
              Deseleccionar
            </Button>
          </div>
        </div>
      )}

      {sheetId && <ProductSheet id={sheetId} onClose={() => setSheetId(null)} onChanged={() => router.refresh()} />}

      {/* Modal de preview/confirmación */}
      {previewMode && previewAction && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h3>Confirmar acción</h3>
            <p>
              ¿Estás seguro de que deseas <strong>{previewAction === "publish" ? "publicar" : previewAction === "unpublish" ? "retirar" : "archivar"}</strong> {selectedIds.size} producto(s)?
            </p>
            <div className={styles.previewList}>
              {Array.from(selectedIds)
                .slice(0, 5)
                .map((id) => {
                  const product = filtered.find((p) => p.id === id);
                  return product ? <div key={id}>{product.title}</div> : null;
                })}
              {selectedIds.size > 5 && <div>+ {selectedIds.size - 5} más</div>}
            </div>
            <div className={styles.modalActions}>
              <Button onClick={() => setPreviewMode(false)} variant="ghost">
                Cancelar
              </Button>
              <Button onClick={handleConfirmAction} disabled={loading} variant="primary">
                {loading ? "Procesando…" : "Confirmar"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
