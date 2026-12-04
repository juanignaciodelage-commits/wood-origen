"use client";

import { useCallback, useState } from "react";
import type { SupplierRow } from "@/core/application/purchasing/purchasing-admin-service";
import type { UrlAnalysis } from "@/core/application/purchasing/supplier-onboarding-service";
import type { SyncIncident, SyncRun, SupplierStatus } from "@/core/domain/purchasing/entities";
import { SYNC_FREQUENCIES } from "@/core/domain/purchasing/entities";
import { Badge, Button, Notice } from "@/ui/primitives";
import { api } from "../utils";
import { CategoryPreview } from "./CategoryPreview";
import { COMPAT_LABEL, FREQUENCY_LABEL, fmtDate, formatMoney, RUN_STATUS_LABEL, SUPPLIER_STATUS_LABEL } from "./format";
import { runUntilDone } from "./run-loop";
import styles from "./purchasing.module.css";

type ImportReport = { dryRun: boolean; total: number; created: number; updated: number; unchanged: number; costsSet: number; rejected: { row: number; error: string }[] };
const statusTone = (s: string | null) => (s === "completed" ? "success" : s === "blocked" || s === "failed" ? "danger" : s === "paused" || s === "partial" ? "warning" : "neutral");

function RunSummary({ run }: { run: SyncRun }) {
  const s = run.stats;
  return (
    <div>
      <div className={styles.row}>
        <Badge tone={statusTone(run.status)}>{RUN_STATUS_LABEL[run.status]}</Badge>
        <span className={styles.muted}>
          {run.kind === "discover" ? "Descubrimiento" : "Sincronización"} · {fmtDate(run.startedAt)} · {run.trigger === "cron" ? "programada" : run.trigger === "cli" ? "terminal" : "manual"} · {s.requests} peticiones
        </span>
      </div>
      <div className={styles.stats}>
        <span><strong>{s.created}</strong>nuevos</span>
        <span><strong>{s.updated}</strong>actualizados</span>
        <span><strong>{s.priceChanges}</strong>cambios de precio</span>
        <span><strong>{s.unchanged}</strong>sin cambios</span>
        <span><strong>{s.errors}</strong>errores</span>
        {s.markedAbsent > 0 && <span><strong>{s.markedAbsent}</strong>ausentes</span>}
      </div>
      {run.changes.filter((c) => c.type === "price_change").slice(0, 5).map((c) => (
        <p key={c.externalId} className={styles.muted}>
          {c.name}: {formatMoney(c.from ?? null, "EUR")} → {formatMoney(c.to ?? null, "EUR")}
        </p>
      ))}
    </div>
  );
}

function CompatBanner({ s }: { s: SupplierRow }) {
  const c = s.compatibility;
  if (!c) return <Notice>Compatibilidad sin comprobar todavía. Pulsa «Descubrir catálogo» para probar la lectura.</Notice>;
  const meta = COMPAT_LABEL[c.status];
  if (c.status === "compatible") return <Badge tone="success">{meta.label}</Badge>;
  return (
    <Notice tone={c.status === "unknown" ? "neutral" : c.status === "needs_adapter" ? "warning" : "danger"}>
      <strong>{meta.label}.</strong> {c.detail}
      {c.status === "needs_adapter" && " Un desarrollador debe crear un adaptador para esta web (ver README, «Incorporar el siguiente proveedor»); mientras tanto puedes importar su tarifa."}
      {c.status === "blocked" && " No se intenta eludir la protección: importa su tarifa (JSON, CSV o Excel) o pide al proveedor un feed o permiso."}
    </Notice>
  );
}

function SupplierCard({ s, onChanged }: { s: SupplierRow; onChanged: () => void }) {
  const [tab, setTab] = useState<"catalog" | "settings" | "errors" | "tariff">("catalog");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "success" | "danger" | "warning"; text: string } | null>(null);
  const [run, setRun] = useState<SyncRun | null>(s.lastRun);
  const [url, setUrl] = useState("");
  const [name, setName] = useState(s.name);
  const [notes, setNotes] = useState(s.notes);
  const [incidents, setIncidents] = useState<(SyncIncident & { runId: string })[] | null>(null);
  const [report, setReport] = useState<(ImportReport & { file: File }) | null>(null);
  const inactive = s.status !== "active";

  async function patch(body: unknown, ok = "Guardado") {
    const res = await api(`/api/v1/admin/purchasing/suppliers/${s.id}`, { method: "PATCH", json: body });
    setMsg(res.ok ? { tone: "success", text: ok } : { tone: "danger", text: res.error?.message ?? "Error" });
    onChanged();
  }
  const setStatus = (status: SupplierStatus, ok: string) => patch({ status }, ok);

  async function fullSync() {
    setBusy(true);
    setMsg(null);
    const r = await runUntilDone(s.id, {}, setRun);
    setBusy(false);
    if (r.run) setRun(r.run);
    setMsg(!r.ok ? { tone: "danger", text: r.error ?? "Error" } : { tone: r.run?.status === "completed" ? "success" : "warning", text: `Sincronización: ${RUN_STATUS_LABEL[r.run?.status ?? "completed"].toLowerCase()}.` });
    onChanged();
  }

  async function loadIncidents() {
    const res = await api<(SyncIncident & { runId: string })[]>(`/api/v1/admin/purchasing/suppliers/${s.id}/incidents`);
    if (res.ok && res.data) setIncidents(res.data);
  }

  async function importFile(file: File, dryRun: boolean) {
    const form = new FormData();
    form.set("file", file);
    form.set("dryRun", dryRun ? "1" : "0");
    const res = await fetch(`/api/v1/admin/purchasing/suppliers/${s.id}/import`, { method: "POST", body: form });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return setMsg({ tone: "danger", text: body.error?.message ?? "No se pudo importar" });
    if (dryRun) setReport({ ...(body.data as ImportReport), file });
    else {
      setReport(null);
      setMsg({ tone: "success", text: `Importado: ${body.data.created} nuevos, ${body.data.updated} actualizados.` });
      onChanged();
    }
  }

  return (
    <article style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-card)", padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-3)", opacity: s.status === "archived" ? 0.75 : 1 }}>
      <div className={styles.supplierHead}>
        <div>
          <h3 style={{ margin: 0 }}>
            {s.name} <Badge tone={s.status === "active" ? "success" : s.status === "paused" ? "warning" : "neutral"}>{SUPPLIER_STATUS_LABEL[s.status]}</Badge> <Badge tone="outline">{s.adapterKey === "generic" ? "Lector genérico" : `Adaptador «${s.adapterKey}»`}</Badge>
          </h3>
          <a href={s.baseUrl} target="_blank" rel="noopener noreferrer" className={styles.muted}>
            {s.baseUrl}
          </a>
        </div>
        <div className={styles.row}>
          <Button disabled={busy || s.status === "archived"} onClick={fullSync}>
            {busy ? "Actualizando…" : "Actualizar catálogo"}
          </Button>
          {s.status === "active" && <Button variant="secondary" onClick={() => setStatus("paused", "Proveedor pausado: no se sincroniza solo. Nada se ha borrado.")}>Pausar</Button>}
          {s.status === "paused" && <Button variant="secondary" onClick={() => setStatus("active", "Proveedor reanudado")}>Reanudar</Button>}
          {s.status !== "archived" ? (
            <Button variant="ghost" onClick={() => confirm(`¿Archivar a ${s.name}? Se oculta y deja de sincronizarse; sus productos y su historial se conservan.`) && setStatus("archived", "Proveedor archivado")}>
              Archivar
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setStatus("paused", "Proveedor restaurado (pausado)")}>Restaurar</Button>
          )}
        </div>
      </div>

      <CompatBanner s={s} />

      <div className={styles.stats}>
        <span><strong>{s.productCount}</strong>productos</span>
        <span><strong>{s.notReadyCount}</strong>sin confirmar para presupuestar</span>
        <span><strong>{s.selectedCategoryCount}/{s.categoryCount}</strong>categorías seleccionadas</span>
        <span><strong>{fmtDate(s.lastSyncAt)}</strong>última sincronización</span>
        <span><strong>{FREQUENCY_LABEL[s.syncFrequency]}</strong>actualización</span>
      </div>

      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {busy && run && <Notice>Procesando… {run.stats.requests} peticiones · {run.cursor.queue.length} pendientes (se reanuda sola por lotes).</Notice>}
      {run && !busy && <RunSummary run={run} />}

      <div className={styles.tabs} style={{ marginBottom: 0 }}>
        {([["catalog", "Categorías y vista previa"], ["settings", "Ajustes"], ["errors", "Historial de errores"], ["tariff", "Importar tarifa"]] as const).map(([k, label]) => (
          <Button key={k} size="sm" variant={tab === k ? "primary" : "secondary"} onClick={() => { setTab(k); if (k === "errors") void loadIncidents(); }}>
            {label}
          </Button>
        ))}
      </div>

      {tab === "catalog" && <CategoryPreview supplierId={s.id} supplierName={s.name} discoveredAt={s.discoveredAt} disabled={s.status === "archived"} onChanged={onChanged} />}

      {tab === "settings" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          <div className={styles.formGrid}>
            <label>
              <span className={styles.muted}>Nombre</span>
              <input className={styles.control} style={{ width: "100%" }} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              <span className={styles.muted}>Frecuencia automática</span>
              <select className={styles.control} style={{ width: "100%" }} value={s.syncFrequency} onChange={(e) => patch({ syncFrequency: e.target.value })}>
                {SYNC_FREQUENCIES.map((f) => (
                  <option key={f} value={f}>{FREQUENCY_LABEL[f]}</option>
                ))}
              </select>
            </label>
            <label className={styles.checkRow}>
              <input type="checkbox" checked={s.showImagesInAdmin} onChange={(e) => patch({ showImagesInAdmin: e.target.checked })} /> Mostrar fotos en el panel
            </label>
          </div>
          <label>
            <span className={styles.muted}>Notas internas</span>
            <textarea className={styles.control} style={{ width: "100%" }} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
          <div className={styles.row}>
            <Button size="sm" onClick={() => patch({ name, notes })}>Guardar nombre y notas</Button>
          </div>
          <p className={styles.muted}>Fotos: {s.imagesAuthorizedForWeb ? "autorizadas para la web" : "solo consulta interna (no autorizadas para la web)"}. Dominios autorizados: {s.allowedHosts.join(", ")}.</p>
          <h4>URLs de arranque</h4>
          <ul className={styles.runs}>
            {s.startUrls.map((u) => (
              <li key={u} className={styles.row}>
                <code style={{ overflowWrap: "anywhere" }}>{u}</code>
                {s.startUrls.length > 1 && <Button size="sm" variant="ghost" onClick={() => patch({ startUrls: s.startUrls.filter((x) => x !== u) })}>Quitar</Button>}
              </li>
            ))}
          </ul>
          <div className={styles.row}>
            <input className={`${styles.control} ${styles.search}`} placeholder={`Añadir URL de ${new URL(s.baseUrl).host}…`} value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Nueva URL" />
            <Button size="sm" variant="secondary" disabled={!url} onClick={() => patch({ addStartUrl: url }).then(() => setUrl(""))}>Añadir</Button>
          </div>
        </div>
      )}

      {tab === "errors" && (
        <div>
          {incidents === null ? <p className={styles.muted}>Cargando…</p> : incidents.length === 0 ? <p className={styles.muted}>Sin incidencias registradas. </p> : (
            <ul className={styles.runs}>
              {incidents.map((i, n) => (
                <li key={n} className={styles.incident}>
                  {fmtDate(i.at)} · <strong>{i.kind}</strong> · {i.message} {i.url && <span className={styles.muted}>({i.url})</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "tariff" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <p className={styles.muted}>Alternativa cuando la web no se puede leer. Acepta JSON, CSV o Excel (.xlsx) con columnas como Código/Referencia, Producto/Nombre, Precio, Coste, Unidad, Categoría, Enlace. Primero se revisa sin guardar.</p>
          <input type="file" accept=".json,.csv,.xlsx" onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0], true)} aria-label="Archivo de tarifa" />
          {report && (
            <Notice tone={report.rejected.length ? "warning" : "success"}>
              Revisión de «{report.file.name}»: {report.total} filas → {report.created} nuevas, {report.updated} a actualizar, {report.costsSet} con coste, {report.rejected.length} rechazadas.
              {report.rejected.slice(0, 5).map((r) => (<div key={r.row}>Fila {r.row}: {r.error}</div>))}
              <div className={styles.row} style={{ marginTop: "var(--space-2)" }}>
                <Button size="sm" onClick={() => importFile(report.file, false)}>Aplicar importación</Button>
                <Button size="sm" variant="ghost" onClick={() => setReport(null)}>Cancelar</Button>
              </div>
            </Notice>
          )}
        </div>
      )}
    </article>
  );
}

function AddSupplier({ onChanged }: { onChanged: () => void }) {
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [ok, setOk] = useState(false);
  const [analysis, setAnalysis] = useState<UrlAnalysis | null>(null);
  const [msg, setMsg] = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const analyze = useCallback(async () => {
    setBusy(true);
    setMsg(null);
    setAnalysis(null);
    const res = await api<UrlAnalysis>("/api/v1/admin/purchasing/suppliers/analyze", { method: "POST", json: { url, confirmAuthorized: ok } });
    setBusy(false);
    if (res.ok && res.data) setAnalysis(res.data);
    else setMsg({ tone: "danger", text: res.error?.message ?? "No se pudo analizar" });
  }, [url, ok]);

  const add = useCallback(async () => {
    setBusy(true);
    const res = await api<{ analysis: UrlAnalysis }>("/api/v1/admin/purchasing/suppliers", { method: "POST", json: { url, name, confirmAuthorized: ok } });
    setBusy(false);
    if (res.ok) {
      const paused = res.data?.analysis.compatibility.status !== "compatible";
      setMsg({ tone: "success", text: paused ? "Proveedor añadido PAUSADO: su web no es compatible con la lectura automática. Importa su tarifa desde su ficha." : "Proveedor añadido. Pulsa «Descubrir catálogo» en su ficha." });
      setUrl("");
      setName("");
      setOk(false);
      setAnalysis(null);
      onChanged();
    } else setMsg({ tone: "danger", text: res.error?.message ?? "No se pudo añadir" });
  }, [url, name, ok, onChanged]);

  const c = analysis?.compatibility;
  return (
    <details style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-card)", padding: "var(--space-4)" }}>
      <summary>+ Añadir otro proveedor desde una URL</summary>
      <p className={styles.muted}>Pega la dirección principal o de una categoría. Se analiza la web (respetando robots.txt) y se te dice con claridad si se puede leer, si necesita un adaptador específico o si bloquea a los lectores automáticos.</p>
      <div className={styles.formGrid}>
        <input className={styles.control} placeholder="https://proveedor.es/catalogo" value={url} onChange={(e) => { setUrl(e.target.value); setAnalysis(null); }} aria-label="URL del proveedor" />
        <input className={styles.control} placeholder="Nombre (opcional)" value={name} onChange={(e) => setName(e.target.value)} aria-label="Nombre del proveedor" />
      </div>
      <label className={styles.checkRow}>
        <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> Confirmo que esta web permite consultar su catálogo público (términos de uso y robots.txt).
      </label>
      <div className={styles.row} style={{ marginTop: "var(--space-2)" }}>
        <Button variant="secondary" disabled={!url || !ok || busy} onClick={analyze}>{busy ? "Analizando…" : "Analizar web"}</Button>
        <Button disabled={!url || !ok || busy || !analysis} onClick={add}>Añadir proveedor</Button>
      </div>
      {analysis && c && (
        <Notice tone={c.status === "compatible" ? "success" : c.status === "needs_adapter" ? "warning" : c.status === "blocked" ? "danger" : "neutral"}>
          <strong>{COMPAT_LABEL[c.status].label}.</strong> {c.detail}
          <div>{analysis.advice}</div>
          {analysis.found.kind && <div className={styles.muted}>Encontrado: {analysis.found.kind === "category" ? `categoría con ${analysis.found.subcategories} subcategorías y ${analysis.found.products} productos` : analysis.found.kind === "product" ? "ficha de producto" : "contenido no reconocido"} {analysis.found.sample.length ? `(${analysis.found.sample.join(", ")})` : ""}</div>}
        </Notice>
      )}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </details>
  );
}

export function SuppliersPanel({ initial, onChanged }: { initial: SupplierRow[]; onChanged: (includeArchived?: boolean) => void }) {
  const [showArchived, setShowArchived] = useState(false);
  const visible = initial.filter((s) => showArchived || s.status !== "archived");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <label className={styles.checkRow}>
        <input type="checkbox" checked={showArchived} onChange={(e) => { setShowArchived(e.target.checked); onChanged(e.target.checked); }} /> Mostrar proveedores archivados
      </label>
      {visible.map((s) => (
        <SupplierCard key={s.id} s={s} onChanged={() => onChanged(showArchived)} />
      ))}
      <AddSupplier onChanged={() => onChanged(showArchived)} />
    </div>
  );
}
