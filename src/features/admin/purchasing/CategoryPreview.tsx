"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { CategoryNode, CategoryTree } from "@/core/application/purchasing/purchasing-admin-service";
import type { SyncRun } from "@/core/domain/purchasing/entities";
import { Badge, Button, Notice } from "@/ui/primitives";
import { api } from "../utils";
import { fmtDate } from "./format";
import { runUntilDone } from "./run-loop";
import styles from "./purchasing.module.css";

/**
 * Vista previa del catálogo de un proveedor: descubre categorías y subcategorías (sin extraer fichas), permite elegir cuáles
 * importar y sincronizarlas individualmente o en conjunto.
 */
export function CategoryPreview({ supplierId, supplierName, discoveredAt, disabled, onChanged }: { supplierId: string; supplierName: string; discoveredAt: string | null; disabled: boolean; onChanged: () => void }) {
  const [tree, setTree] = useState<CategoryTree | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: "success" | "danger" | "warning"; text: string } | null>(null);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState<SyncRun | null>(null);

  const load = useCallback(async () => {
    const res = await api<CategoryTree>(`/api/v1/admin/purchasing/suppliers/${supplierId}/categories`);
    if (res.ok && res.data) setTree(res.data);
  }, [supplierId]);
  useEffect(() => {
    void load();
  }, [load, discoveredAt]);

  const children = useMemo(() => {
    const m = new Map<string | null, CategoryNode[]>();
    for (const n of tree?.nodes ?? []) m.set(n.parentKey, [...(m.get(n.parentKey) ?? []), n]);
    return m;
  }, [tree]);

  async function discover() {
    setBusy("discover");
    setMsg(null);
    const r = await runUntilDone(supplierId, { mode: "discover" }, setProgress);
    setBusy(null);
    setProgress(null);
    await load();
    onChanged();
    if (!r.ok) setMsg({ tone: "danger", text: r.error ?? "Error" });
    else if (r.run?.status === "blocked") setMsg({ tone: "warning", text: "El sitio bloquea la lectura automática. No se intenta eludir: importa su tarifa." });
    else setMsg({ tone: "success", text: `Descubiertas ${r.run?.stats.categoriesVisited ?? 0} páginas de categoría. Revisa la vista previa y marca las que quieras importar.` });
  }

  async function select(ids: string[], selected: boolean) {
    const res = await api<CategoryTree>(`/api/v1/admin/purchasing/suppliers/${supplierId}/categories`, { method: "PATCH", json: { ids, selected } });
    if (res.ok && res.data) setTree(res.data);
  }
  async function selectAll(all: boolean) {
    const res = await api<CategoryTree>(`/api/v1/admin/purchasing/suppliers/${supplierId}/categories`, { method: "PATCH", json: { all } });
    if (res.ok && res.data) setTree(res.data);
  }

  async function sync(body: Record<string, unknown>, label: string) {
    setBusy(label);
    setMsg(null);
    const r = await runUntilDone(supplierId, body, setProgress);
    setBusy(null);
    setProgress(null);
    await load();
    onChanged();
    const s = r.run?.stats;
    if (!r.ok) setMsg({ tone: "danger", text: r.error ?? "Error" });
    else setMsg({ tone: r.run?.status === "completed" ? "success" : "warning", text: `${label}: ${s?.created ?? 0} nuevos, ${s?.updated ?? 0} actualizados, ${s?.priceChanges ?? 0} cambios de precio, ${s?.errors ?? 0} errores.` });
  }

  const renderNode = (n: CategoryNode, depth: number): React.ReactNode => {
    const kids = children.get(n.key) ?? [];
    const expanded = open.has(n.id);
    return (
      <li key={n.id} style={{ listStyle: "none" }}>
        <div className={styles.row} style={{ paddingLeft: depth * 20, padding: "var(--space-1) 0 var(--space-1) " + depth * 20 + "px" }}>
          {kids.length > 0 ? (
            <button type="button" className={styles.star} style={{ width: 22, height: 22 }} aria-expanded={expanded} aria-label={expanded ? "Contraer" : "Expandir"} onClick={() => setOpen((s) => { const x = new Set(s); if (x.has(n.id)) x.delete(n.id); else x.add(n.id); return x; })}>
              {expanded ? "−" : "+"}
            </button>
          ) : (
            <span style={{ width: 22 }} />
          )}
          <label className={styles.checkRow}>
            <input type="checkbox" checked={n.selected} onChange={(e) => select([n.id], e.target.checked)} />
            <strong>{n.name}</strong>
          </label>
          <Badge tone="outline">{n.kind === "branch" ? `${n.childCount} subcategorías` : n.kind === "leaf" ? "listado" : "sin productos"}</Badge>
          <span className={styles.muted}>{n.totalProducts > 0 ? `${n.totalProducts} productos` : ""}</span>
          <span className={styles.muted}>{n.lastSyncAt ? `sincronizada ${fmtDate(n.lastSyncAt)}` : "sin sincronizar"}</span>
          {n.kind !== "branch" && (
            <Button size="sm" variant="ghost" disabled={disabled || busy !== null} onClick={() => sync({ categoryIds: [n.id] }, `Sincronizar «${n.name}»`)}>
              Sincronizar solo esta
            </Button>
          )}
        </div>
        {kids.length > 0 && expanded && <ul style={{ margin: 0, padding: 0 }}>{kids.map((k) => renderNode(k, depth + 1))}</ul>}
      </li>
    );
  };

  const roots = children.get(null) ?? [];
  const t = tree?.totals;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <div className={styles.row}>
        <Button size="sm" disabled={disabled || busy !== null} onClick={discover}>
          {busy === "discover" ? "Descubriendo…" : tree && tree.nodes.length ? "Volver a descubrir catálogo" : "Descubrir catálogo"}
        </Button>
        {tree && tree.nodes.length > 0 && (
          <>
            <Button size="sm" variant="secondary" onClick={() => setOpen(new Set(tree.nodes.filter((n) => n.kind === "branch").map((n) => n.id)))}>
              Expandir todo
            </Button>
            <Button size="sm" variant="secondary" onClick={() => selectAll(true)}>
              Seleccionar todo
            </Button>
            <Button size="sm" variant="ghost" onClick={() => selectAll(false)}>
              Ninguna
            </Button>
          </>
        )}
        <span className={styles.muted}>Descubrir solo lee las páginas de categorías (no las fichas): es la vista previa antes de una extracción masiva.</span>
      </div>
      {busy && progress && (
        <Notice>
          {busy.startsWith("Sincronizar") || busy === "Sincronizar seleccionadas" ? "Sincronizando" : "Descubriendo"}… {progress.stats.requests} peticiones · {progress.cursor.queue.length} pendientes (se reanuda sola por lotes)
        </Notice>
      )}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {tree && tree.nodes.length === 0 && !busy && <p className={styles.muted}>Aún no se ha descubierto el catálogo de {supplierName}.</p>}
      {tree && tree.nodes.length > 0 && (
        <>
          <div className={styles.stats}>
            <span><strong>{t?.categories}</strong>categorías</span>
            <span><strong>{t?.listedProducts}</strong>productos listados</span>
            <span><strong>{t?.selectedLeaves}</strong>seleccionadas</span>
            <span><strong>{t?.productsToImport}</strong>productos a importar</span>
            <span><strong>~{tree.estimate.minutes} min</strong>estimado ({tree.estimate.requests} peticiones, ≥1 s cada una)</span>
          </div>
          <ul style={{ margin: 0, padding: 0 }}>{roots.map((n) => renderNode(n, 0))}</ul>
          <div className={styles.row}>
            <Button disabled={disabled || busy !== null || (t?.selectedLeaves ?? 0) === 0} onClick={() => sync({ useSelected: true }, "Sincronizar seleccionadas")}>
              Sincronizar seleccionadas ({t?.selectedLeaves ?? 0})
            </Button>
            <span className={styles.muted}>La actualización programada usará solo las categorías seleccionadas.</span>
          </div>
        </>
      )}
    </div>
  );
}
