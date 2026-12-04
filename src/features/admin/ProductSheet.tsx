"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import type { ContentRecord } from "@/core/domain/content/collections";
import { AVAILABILITY_LABEL, type ProductData } from "@/core/domain/content/entities";
import { formatMoney, formatPrice } from "@/core/domain/shared/price";
import { Badge, Button, ButtonLink, Notice, type BadgeTone } from "@/ui/primitives";
import { api } from "./utils";
import styles from "./admin.module.css";

const STATUS: Record<ContentRecord["status"], [string, BadgeTone]> = { draft: ["Borrador", "warning"], published: ["Publicado", "success"], archived: ["Archivado", "outline"] };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={styles.sheetRow}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Ficha rápida de un producto: resumen público, datos internos (solo admin) y qué falta para publicar. La edición completa está en «Editar ficha completa». */
export function ProductSheet({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged?: () => void }) {
  const [rec, setRec] = useState<ContentRecord<ProductData> | null>(null);
  const [issues, setIssues] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [r, v] = await Promise.all([api<ContentRecord<ProductData>>(`/api/v1/admin/content/products/${id}`), api<{ issues: string[] }>(`/api/v1/admin/content/products/${id}/validate`, { method: "POST" })]);
    if (r.ok && r.data) {
      setRec(r.data);
      setDesc(r.data.draft.description);
    } else setError(r.error?.message ?? "No se pudo cargar la ficha");
    if (v.ok && v.data) setIssues(v.data.issues);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveDescription() {
    if (!rec) return;
    setBusy(true);
    setMsg(null);
    const res = await api(`/api/v1/admin/content/products/${id}`, { method: "PUT", json: { expectedRevision: rec.revision, data: { ...rec.draft, description: desc } } });
    setBusy(false);
    if (!res.ok) return setError(res.error?.message ?? "No se pudo guardar");
    setError(null);
    setMsg("Descripción guardada.");
    await load();
    onChanged?.();
  }

  async function publish() {
    if (!rec) return;
    setBusy(true);
    setMsg(null);
    const res = await api(`/api/v1/admin/content/products/${id}/publish`, { method: "POST", json: { expectedRevision: rec.revision } });
    setBusy(false);
    if (!res.ok) {
      const det = Array.isArray(res.error?.details) ? (res.error!.details as { message?: string }[]).map((d) => d.message).join("; ") : "";
      return setError(`${res.error?.message ?? "No se pudo publicar"}${det ? `: ${det}` : ""}`);
    }
    setError(null);
    setMsg("Publicado: ya es visible en la web.");
    await load();
    onChanged?.();
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const d = rec?.draft;
  const images = d ? [d.heroImageId, ...d.galleryIds].filter((x): x is string => !!x) : [];
  const [statusLabel, statusTone] = rec ? STATUS[rec.status] : ["", "outline" as BadgeTone];

  return (
    <div className={styles.sheetOverlay} onClick={onClose}>
      <aside className={styles.sheet} role="dialog" aria-modal="true" aria-label="Ficha de producto" onClick={(e) => e.stopPropagation()}>
        <div className={styles.sheetHead}>
          <div>
            <h2>{d?.name ?? "Cargando…"}</h2>
            {rec && (
              <div className={styles.badges}>
                <Badge tone={statusTone}>{statusLabel}</Badge>
                {rec.status === "published" && rec.publishedRevision !== rec.revision && <Badge tone="warning">Cambios sin publicar</Badge>}
                <span className={styles.slug}>/{d?.slug}</span>
              </div>
            )}
          </div>
          <button type="button" className={styles.sheetClose} onClick={onClose} aria-label="Cerrar ficha">
            ✕
          </button>
        </div>

        {error && <Notice tone="danger">{error}</Notice>}
        {msg && <Notice tone="success">{msg}</Notice>}

        {rec && d && (
          <>
            <div className={styles.sheetActions}>
              <ButtonLink href={`/admin/products/${rec.id}`}>Editar ficha completa</ButtonLink>
              {rec.status !== "archived" && (rec.status !== "published" || rec.publishedRevision !== rec.revision) && (
                <Button variant="secondary" onClick={publish} disabled={busy || !issues || issues.length > 0} title={issues && issues.length > 0 ? "Resuelve primero lo que falta" : undefined}>
                  {rec.status === "published" ? "Publicar cambios" : "Publicar"}
                </Button>
              )}
            </div>

            {issues && issues.length > 0 && (
              <Notice tone="warning">
                <strong>Para poder publicarlo falta:</strong>
                <ul>
                  {issues.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </Notice>
            )}
            {issues && issues.length === 0 && <Notice tone="success">Listo para publicar (revisa antes los datos de abajo).</Notice>}

            {images.length > 0 ? (
              <div className={styles.sheetImages}>
                {images.map((m, i) => (
                  <Image key={m} src={`/api/v1/media/${m}`} alt={i === 0 ? d.name : `${d.name} (${i + 1})`} width={i === 0 ? 560 : 120} height={i === 0 ? 360 : 90} className={i === 0 ? styles.sheetHero : styles.sheetThumb} />
                ))}
              </div>
            ) : (
              <Notice tone="warning">Sin imágenes todavía.</Notice>
            )}

            <h3>Lo que verá el público</h3>
            <dl className={styles.sheetList}>
              <Row label="Precio">{formatPrice(d.price)}{d.price.kind !== "on_request" && d.price.taxIncluded !== null ? (d.price.taxIncluded ? " (IVA incl.)" : " (sin IVA)") : ""}</Row>
              <Row label="Disponibilidad">{AVAILABILITY_LABEL[d.availability]}</Row>
            </dl>
            <label className={styles.sheetField}>
              <span>Descripción {d.description ? "" : "(obligatoria para publicar)"}</span>
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={6} maxLength={4000} placeholder="Escribe aquí la descripción que verá el cliente" />
            </label>
            <div className={styles.sheetActions}>
              <Button size="sm" onClick={saveDescription} disabled={busy || desc === d.description}>
                Guardar descripción
              </Button>
            </div>

            {d.specs.length > 0 && (
              <>
                <h3>Especificaciones</h3>
                <dl className={styles.sheetList}>
                  {d.specs.map((s) => (
                    <Row key={s.label} label={s.label}>
                      {s.value}
                    </Row>
                  ))}
                </dl>
              </>
            )}

            {d.variants.length > 0 && (
              <>
                <h3>Variantes ({d.variants.length})</h3>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Precio</th>
                      <th>Coste (interno)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.variants.map((v) => (
                      <tr key={v.id}>
                        <td>{v.name}</td>
                        <td>{formatPrice(v.price)}</td>
                        <td>{v.internal.purchaseCost ? formatMoney(v.internal.purchaseCost) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            <h3>
              Datos internos <Badge tone="outline">Privado · nunca se publica</Badge>
            </h3>
            <dl className={styles.sheetList}>
              <Row label="Proveedor">{d.internal.supplierName || "—"}</Row>
              <Row label="Referencia proveedor">{d.internal.supplierRef || "—"}</Row>
              <Row label="Enlace del proveedor">
                {d.internal.supplierUrl ? (
                  <a href={d.internal.supplierUrl} target="_blank" rel="noopener noreferrer">
                    Abrir ficha del proveedor ↗
                  </a>
                ) : (
                  "—"
                )}
              </Row>
              <Row label="Coste de compra">{d.internal.purchaseCost ? formatMoney(d.internal.purchaseCost) : "—"}</Row>
              <Row label="Margen aplicado">{d.internal.marginPct ? `${d.internal.marginPct} %` : "—"}</Row>
              <Row label="Código interno">{d.internal.internalCode || "—"}</Row>
              <Row label="Revisión interna">{{ pending: "Pendiente", approved: "Aprobada", rejected: "Rechazada" }[d.internal.internalReviewStatus]}</Row>
              <Row label="Notas">{d.internal.privateNotes ? <span className={styles.sheetPre}>{d.internal.privateNotes}</span> : "—"}</Row>
            </dl>
          </>
        )}
      </aside>
    </div>
  );
}
