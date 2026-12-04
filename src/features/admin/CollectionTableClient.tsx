"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import type { RecordSummary } from "@/core/application/admin/content-admin-service";
import { Badge } from "@/ui/primitives";
import { Table } from "@/ui/composed/Table";
import styles from "./admin.module.css";

const TONE = { draft: "warning", published: "success", archived: "outline" } as const;
const LABEL = { draft: "Borrador", published: "Publicado", archived: "Archivado" } as const;

type ViewFilter = "todos" | "publicados" | "borradores" | "cambios-pendientes" | "archivados";

interface CollectionTableClientProps {
  collection: string;
  items: RecordSummary[];
}

export function CollectionTableClient({ collection, items }: CollectionTableClientProps) {
  const [currentView, setCurrentView] = useState<ViewFilter>("todos");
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
    async (action: string) => {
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

  if (collection !== "products") {
    return (
      <Table empty={filtered.length === 0 ? `No hay ${collection}.` : undefined}>
        <Table.Head>
          <Table.Th>Nombre</Table.Th>
          <Table.Th>Slug</Table.Th>
          <Table.Th>Estado</Table.Th>
          <Table.Th>Actualizado</Table.Th>
        </Table.Head>
        <Table.Body>
          {filtered.map((r) => (
            <Table.Row key={r.id}>
              <Table.Td>
                <Link href={`/admin/${collection}/${r.id}`}>
                  <strong>{r.title}</strong>
                </Link>
              </Table.Td>
              <Table.Td>{r.slug ?? "—"}</Table.Td>
              <Table.Td>
                <Badge tone={TONE[r.status]}>{LABEL[r.status]}</Badge>{" "}
                {r.hasUnpublishedChanges && <Badge tone="warning">cambios sin publicar</Badge>}
              </Table.Td>
              <Table.Td>{new Date(r.updatedAt).toLocaleString("es-ES")}</Table.Td>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    );
  }

  const allSelected = filtered.length > 0 && selectedIds.size === filtered.length;

  return (
    <>
      {message && (
        <div className={`${styles.message} ${styles[`message-${message.type}`]}`} role="alert">
          {message.text}
        </div>
      )}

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

      <Table empty={filtered.length === 0 ? `No hay ${collection}.` : undefined}>
        <Table.Head>
          <Table.Th>
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleSelectAll}
              title={allSelected ? "Deseleccionar todos" : "Seleccionar todos"}
            />
          </Table.Th>
          <Table.Th>Nombre</Table.Th>
          <Table.Th>Slug</Table.Th>
          <Table.Th>Estado</Table.Th>
          <Table.Th>Actualizado</Table.Th>
        </Table.Head>
        <Table.Body>
          {filtered.map((r) => (
            <Table.Row key={r.id}>
              <Table.Td>
                <input
                  type="checkbox"
                  checked={selectedIds.has(r.id)}
                  onChange={() => toggleSelect(r.id)}
                />
              </Table.Td>
              <Table.Td>
                <Link href={`/admin/${collection}/${r.id}`}>
                  <strong>{r.title}</strong>
                </Link>
              </Table.Td>
              <Table.Td>{r.slug ?? "—"}</Table.Td>
              <Table.Td>
                <Badge tone={TONE[r.status]}>{LABEL[r.status]}</Badge>{" "}
                {r.hasUnpublishedChanges && <Badge tone="warning">cambios sin publicar</Badge>}
              </Table.Td>
              <Table.Td>{new Date(r.updatedAt).toLocaleString("es-ES")}</Table.Td>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </>
  );
}
