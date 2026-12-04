"use client";

import { useState } from "react";
import type { MasterReport } from "@/core/application/purchasing/master-import-service";
import { Badge, Button, Notice } from "@/ui/primitives";
import styles from "./purchasing.module.css";
import { COMPAT_LABEL, formatMoney } from "./format";

/** Importación del Excel maestro: inspecciona hojas y columnas, muestra una VISTA PREVIA y solo entonces permite aplicar. */
export function MasterImportPanel({ onApplied }: { onApplied: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [report, setReport] = useState<MasterReport | null>(null);
  const [captures, setCaptures] = useState(false);
  const [supplierMap, setSupplierMap] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "success" | "danger"; text: string } | null>(null);

  async function send(f: File, dryRun: boolean, includeCaptures: boolean, map: Record<string, string> = supplierMap) {
    setBusy(true);
    setMsg(null);
    const form = new FormData();
    form.set("file", f);
    form.set("dryRun", dryRun ? "1" : "0");
    form.set("includeCaptures", includeCaptures ? "1" : "0");
    if (Object.keys(map).length) form.set("supplierMap", JSON.stringify(map));
    const res = await fetch("/api/v1/admin/purchasing/master-import", { method: "POST", body: form });
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg({ tone: "danger", text: body.error?.message ?? "No se pudo leer el Excel" });
    setReport(body.data as MasterReport);
    if (!dryRun) {
      setMsg({ tone: "success", text: `Importación aplicada: ${body.data.offers.new} ofertas nuevas, ${body.data.offers.enriched} productos ya existentes enriquecidos, ${body.data.offers.updated} actualizadas, ${body.data.offers.unchanged} sin cambios.` });
      onApplied();
    }
  }

  const r = report;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <p className={styles.muted}>
        Sube <strong>WOOD_ORIGEN_Catalogo_Maestro</strong> (.xlsm o .xlsx, versión vigente). Primero se inspeccionan sus hojas y columnas y se muestra una vista previa: <strong>no se escribe nada hasta que pulses «Aplicar»</strong>. Cada fila se busca primero entre los productos que el proveedor <strong>ya tiene (por ejemplo los leídos por el scraper)</strong>: si existe, se le <strong>añaden</strong> el código de catálogo, la referencia FC y la tarifa del Excel <strong>sin tocar su precio publicado</strong>; si no existe, se crea como oferta sin verificar. Nunca se borra nada ni se crean materiales propios solos.
      </p>
      <input type="file" accept=".xlsx,.xlsm" aria-label="Excel maestro" onChange={(e) => { const f = e.target.files?.[0] ?? null; setFile(f); setReport(null); setSupplierMap({}); if (f) void send(f, true, captures, {}); }} />
      <label className={styles.checkRow}>
        <input type="checkbox" checked={captures} onChange={(e) => { setCaptures(e.target.checked); if (file) void send(file, true, e.target.checked); }} /> Incluir «Capturas nuevas» (candidatos sin revisar: se traen como ofertas SIN verificar)
      </label>
      {busy && <Notice>Leyendo el Excel…</Notice>}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {r && (
        <>
          {r.warnings.map((w) => (
            <Notice key={w} tone="warning">{w}</Notice>
          ))}
          <h4>Hojas y columnas</h4>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Hoja</th><th>Rol</th><th className={styles.num}>Filas</th><th>Cabecera en fila</th><th>Columnas no reconocidas</th></tr></thead>
              <tbody>
                {r.sheets.map((s) => (
                  <tr key={s.sheet}>
                    <td>{s.sheet}</td>
                    <td><Badge tone={s.role === "materials" || s.role === "catalog" || s.role === "alternatives" || s.role === "captures" || s.role === "suppliers" ? "success" : "neutral"}>{{ materials: "Materiales", catalog: "Catálogo (principal)", alternatives: "Ofertas alternativas", captures: "Capturas nuevas", suppliers: "Proveedores", control: "Control (informativa)", readme: "Instrucciones", unknown: "No reconocida" }[s.role]}</Badge></td>
                    <td className={styles.num}>{s.rows}</td>
                    <td>{s.headerRow ?? "—"}</td>
                    <td>{s.unrecognized.join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h4>Vista previa de la importación</h4>
          <div className={styles.stats}>
            <span><strong>{r.offers.new}</strong>ofertas nuevas</span>
            <span><strong>{r.offers.enriched}</strong>productos existentes enriquecidos (precio publicado intacto)</span>
            <span><strong>{r.offers.updated}</strong>a actualizar ({r.offers.priceChanges} con cambio de precio)</span>
            <span><strong>{r.offers.unchanged}</strong>sin cambios</span>
            <span><strong>{r.offers.rejected + r.offers.duplicatesInFile}</strong>rechazadas / repetidas</span>
            <span><strong>{r.offers.possibleDuplicates}</strong>posibles duplicados</span>
            <span><strong>{r.offers.withoutPrice}</strong>sin precio</span>
            <span><strong>{r.offers.withoutUnit}</strong>sin unidad</span>
            <span><strong>{r.offers.mergedAlternatives}</strong>ofertas alternativas fusionadas</span>
          </div>
          <p className={styles.muted}>
            Estado de las tarifas: {r.offers.byPriceStatus.historic} históricas, {r.offers.byPriceStatus.unverified} sin verificar. <strong>Ninguna se usará para presupuestar</strong> hasta que alguien confirme unidad, IVA y vigencia. Favoritos propuestos: {r.favorites.proposed} · activados: {r.favorites.activated}. Capturas nuevas: {r.captures.total} ({r.captures.note})
          </p>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Proveedor del Excel</th><th className={styles.num}>Ofertas</th><th>Se añade a</th><th className={styles.num}>Ya tenía</th><th className={styles.num}>Enriquecidos</th><th>Acceso web</th><th>Fuente</th></tr></thead>
              <tbody>
                {r.suppliers.map((s) => (
                  <tr key={s.slug}>
                    <td>{s.name}</td>
                    <td className={styles.num}>{s.offers}</td>
                    <td>
                      <select
                        aria-label={`Proveedor para ${s.name}`}
                        value={supplierMap[s.slug] ?? s.supplierId ?? "new"}
                        disabled={busy}
                        onChange={(e) => {
                          const next = { ...supplierMap, [s.slug]: e.target.value };
                          setSupplierMap(next);
                          if (file) void send(file, true, captures, next);
                        }}
                      >
                        <option value="new">Crear proveedor nuevo (pausado)</option>
                        {r.existingSuppliers.map((x) => (<option key={x.id} value={x.id}>{x.name}</option>))}
                      </select>
                      <div className={styles.muted}>{s.matchedBy === "new" ? "sin pareja" : s.matchedBy === "manual" ? "asignado a mano" : s.matchedBy === "slug" ? "mismo nombre" : "por nombre/dominio"}</div>
                    </td>
                    <td className={styles.num}>{s.existingOffers}</td>
                    <td className={styles.num}>{s.enriched}</td>
                    <td><Badge tone={COMPAT_LABEL[s.compatibility].tone}>{COMPAT_LABEL[s.compatibility].label}</Badge></td>
                    <td className={styles.muted}>{s.sourceStatus ?? s.sourceUrl ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {r.changes.length > 0 && (
            <details>
              <summary>Primeros cambios ({r.changes.length})</summary>
              <ul className={styles.runs}>
                {r.changes.slice(0, 30).map((c) => (
                  <li key={c.supplier + c.externalId}>
                    {c.supplier} · {c.externalId} · {c.name} — {c.kind === "new" ? "nueva" : c.kind === "price" ? `precio ${formatMoney(c.from ?? null, "EUR")} → ${formatMoney(c.to ?? null, "EUR")}` : c.kind === "enriched" ? `se añade a «${c.linkedTo?.externalId}» (por ${c.linkedTo?.by}); su precio publicado no cambia` : "datos actualizados"}
                  </li>
                ))}
              </ul>
            </details>
          )}
          {(r.rejected.length > 0 || r.possibleDuplicates.length > 0) && (
            <details>
              <summary>Filas rechazadas y posibles duplicados ({r.rejected.length + r.possibleDuplicates.length})</summary>
              <ul className={styles.runs}>
                {r.rejected.slice(0, 40).map((x, i) => (<li key={i} className={styles.incident}>{x.sheet} fila {x.row}: {x.error}</li>))}
                {r.possibleDuplicates.map((d) => (<li key={d.externalId}>{d.supplier}: {d.externalId} comparte la referencia {d.reference} con {d.sameAs}: no se importa para no duplicar</li>))}
              </ul>
            </details>
          )}
          {r.dryRun && file && (
            <div className={styles.row}>
              <Button disabled={busy} onClick={() => send(file, false, captures)}>Aplicar importación</Button>
              <span className={styles.muted}>Es seguro repetirla: no duplica.</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
