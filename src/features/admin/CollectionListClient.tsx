"use client";

import { useState, useMemo, useCallback } from "react";
import type { RecordSummary } from "@/core/application/admin/content-admin-service";
import styles from "./admin.module.css";

type ViewFilter = "todos" | "publicados" | "borradores" | "cambios-pendientes" | "archivados";
type ViewMode = "table" | "gallery";
type Action = "publish" | "unpublish" | "archive" | null;

interface CollectionListClientProps {
  collection: string;
  items: RecordSummary[];
}

export function CollectionListClient({ collection, items }: CollectionListClientProps) {
  const [currentView, setCurrentView] = useState<ViewFilter>("todos");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      switch (currentView) {
        case "publicados":
          return item.status === "published";
        case "borradores":
          return item.status === "draft";
        case "cambios-pendientes":
          return item.hasUnpublishedChanges;
        case "archivados":
          return item.status === "archived";
        default:
          return true;
      }
    });
  }, [items, currentView]);

  const counts = useMemo(
    () => ({
      todos: items.length,
      publicados: items.filter((i) => i.status === "published").length,
      borradores: items.filter((i) => i.status === "draft").length,
      "cambios-pendientes": items.filter((i) => i.hasUnpublishedChanges).length,
      archivados: items.filter((i) => i.status === "archived").length,
    }),
    [items]
  );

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

  const executeBulkAction = useCallback(
    async (action: Action) => {
      if (!action || selectedIds.size === 0) return;

      setLoading(true);
      setMessage(null);

      try {
        const response = await fetch("/admin/api/bulk-action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            collection,
            productIds: Array.from(selectedIds),
          }),
        });

        const data = await response.json();

        if (response.ok && data.successful > 0) {
          setMessage({
            type: "success",
            text: `${data.successful} de ${data.total} actualizados correctamente`,
          });
          setSelectedIds(new Set());
          // La página debería recargarse para reflejar cambios
          setTimeout(() => window.location.reload(), 1500);
        } else {
          setMessage({
            type: "error",
            text: data.error || "Error al actualizar productos",
          });
        }
      } catch (error) {
        setMessage({
          type: "error",
          text: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        });
      } finally {
        setLoading(false);
      }
    },
    [selectedIds, collection]
  );

  if (collection !== "products") return null;

  return (
    <div className={styles.collectionClient}>
      {/* Mensaje de estado */}
      {message && (
        <div
          className={`${styles.message} ${styles[`message-${message.type}`]}`}
          role="alert"
        >
          {message.text}
        </div>
      )}

      {/* Filtros de vista */}
      <div className={styles.viewFilters}>
        {(["todos", "publicados", "borradores", "cambios-pendientes", "archivados"] as const).map((view) => (
          <button
            key={view}
            className={`${styles.filterButton} ${currentView === view ? styles.active : ""}`}
            onClick={() => {
              setCurrentView(view);
              setSelectedIds(new Set());
            }}
          >
            <span className={styles.filterLabel}>
              {view === "cambios-pendientes"
                ? "Cambios pendientes"
                : view === "todos"
                  ? "Todos"
                  : view === "publicados"
                    ? "Publicados"
                    : view === "borradores"
                      ? "Borradores"
                      : "Archivados"}
            </span>
            <span className={styles.filterCount}>{counts[view]}</span>
          </button>
        ))}
      </div>

      {/* Barra de herramientas */}
      <div className={styles.toolbar}>
        <div className={styles.viewToggle}>
          <button
            className={`${styles.viewBtn} ${viewMode === "table" ? styles.active : ""}`}
            onClick={() => setViewMode("table")}
            title="Vista de tabla"
          >
            ≡ Tabla
          </button>
          <button
            className={`${styles.viewBtn} ${viewMode === "gallery" ? styles.active : ""}`}
            onClick={() => setViewMode("gallery")}
            title="Vista de galería"
          >
            ⊞ Galería
          </button>
        </div>

        {selectedIds.size > 0 && (
          <div className={styles.bulkBar}>
            <span className={styles.selectedText}>{selectedIds.size} seleccionado(s)</span>
            <button
              className={styles.bulkBtn}
              onClick={() => executeBulkAction("publish")}
              disabled={loading}
            >
              {loading ? "Publicando..." : "Publicar"}
            </button>
            <button
              className={styles.bulkBtn}
              onClick={() => executeBulkAction("unpublish")}
              disabled={loading}
            >
              {loading ? "Retirando..." : "Retirar"}
            </button>
            <button
              className={styles.bulkBtn}
              onClick={() => executeBulkAction("archive")}
              disabled={loading}
            >
              {loading ? "Archivando..." : "Archivar"}
            </button>
            <button
              className={styles.bulkBtn}
              onClick={() => setSelectedIds(new Set())}
              disabled={loading}
            >
              Deseleccionar
            </button>
          </div>
        )}
      </div>

      {/* Selector de todos */}
      {filtered.length > 0 && (
        <div className={styles.selectAll}>
          <input
            type="checkbox"
            id={`select-all-${collection}`}
            checked={selectedIds.size === filtered.length && filtered.length > 0}
            onChange={toggleSelectAll}
          />
          <label htmlFor={`select-all-${collection}`}>
            Seleccionar todos ({filtered.length})
          </label>
        </div>
      )}
    </div>
  );
}
