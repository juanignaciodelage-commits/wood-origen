"use client";

import { useCallback, useState } from "react";
import type { MaterialRow, OfferGroup } from "@/core/application/purchasing/purchasing-admin-service";
import type { QuoteLine } from "@/core/application/purchasing/material-bridge-service";
import type { CanonicalMaterial } from "@/core/domain/purchasing/entities";
import { Badge, Button, Notice } from "@/ui/primitives";
import { api } from "../utils";
import { fmtDate, formatMoney, formatPrice, MATERIAL_STATUS_LABEL, taxLabel } from "./format";
import styles from "./purchasing.module.css";

type Compare = { material: CanonicalMaterial; groups: OfferGroup[]; withoutPrice: { id: string; supplierName: string; name: string }[] };
type Msg = { tone: "success" | "danger" | "warning"; text: string };

/** Compras > Materiales (nivel 2): materiales propios de Wood Origen, comparación de ofertas, aprobación, presupuesto y borrador web. */
export function MaterialsManager({ initial, webCategories }: { initial: MaterialRow[]; webCategories: { id: string; label: string }[] }) {
  const [items, setItems] = useState(initial);
  const [sel, setSel] = useState<string | null>(null);
  const [cmp, setCmp] = useState<Compare | null>(null);
  const [msg, setMsg] = useState<Msg | null>(null);
  const [name, setName] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "quotes" | "favorites">("all");
  const [form, setForm] = useState({ name: "", category: "", unit: "", notes: "", salePrice: "", woSku: "", fcReference: "" });
  const [qty, setQty] = useState("1");
  const [line, setLine] = useState<QuoteLine | null>(null);
  const [categoryId, setCategoryId] = useState(webCategories[0]?.id ?? "");
  const [customerId, setCustomerId] = useState("");

  const reload = useCallback(async () => {
    const res = await api<MaterialRow[]>("/api/v1/admin/purchasing/materials");
    if (res.ok && res.data) setItems(res.data);
  }, []);

  async function open(id: string) {
    setSel(id);
    setLine(null);
    setMsg(null);
    const res = await api<Compare>(`/api/v1/admin/purchasing/materials/${id}`);
    if (res.ok && res.data) {
      setCmp(res.data);
      const m = res.data.material;
      setForm({ name: m.name, category: m.category ?? "", unit: m.unit ?? "", notes: m.notes, salePrice: m.salePrice ?? "", woSku: m.woSku ?? "", fcReference: m.fcReference ?? "" });
    }
  }

  async function create() {
    const res = await api<{ id: string }>("/api/v1/admin/purchasing/materials", { method: "POST", json: { name } });
    if (res.ok && res.data) {
      setName("");
      await reload();
      await open(res.data.id);
    } else setMsg({ tone: "danger", text: res.error?.message ?? "Error" });
  }

  async function save(body: unknown, ok: string, id = sel) {
    const res = await api<Compare>(`/api/v1/admin/purchasing/materials/${id}`, { method: "PATCH", json: body });
    if (res.ok && res.data) {
      if (id === sel) setCmp(res.data);
      setMsg({ tone: "success", text: ok });
      await reload();
    } else setMsg({ tone: "danger", text: res.error?.message ?? "Error" });
  }

  async function previewLine() {
    const res = await api<QuoteLine>(`/api/v1/admin/purchasing/materials/${sel}/quote-line?quantity=${encodeURIComponent(qty)}`);
    if (res.ok && res.data) {
      setLine(res.data);
      setMsg(null);
    } else {
      setLine(null);
      setMsg({ tone: "warning", text: res.error?.message ?? "No se puede presupuestar" });
    }
  }

  async function draftEstimate() {
    const res = await api<{ estimate: { estimateNumber: string } }>("/api/v1/admin/purchasing/materials/quote-draft", { method: "POST", json: { customerId, items: [{ materialId: sel, quantity: qty }] } });
    setMsg(res.ok ? { tone: "success", text: `Presupuesto en BORRADOR ${res.data?.estimate.estimateNumber} creado en Mi Taller. No se ha tocado ningún presupuesto existente.` } : { tone: "danger", text: res.error?.message ?? "Error" });
  }

  async function webDraft() {
    const res = await api<{ productId: string; existing: boolean }>(`/api/v1/admin/purchasing/materials/${sel}/web-draft`, { method: "POST", json: { categoryId } });
    if (res.ok && res.data) {
      setMsg({ tone: "success", text: res.data.existing ? "Ya existía un borrador web de este material." : "Borrador de producto web creado. NO está publicado: complétalo y publícalo desde Contenido › Productos." });
      await reload();
    } else setMsg({ tone: "danger", text: res.error?.message ?? "Error" });
  }

  const m = cmp?.material;
  const row = items.find((i) => i.id === sel);
  const visible = items.filter((i) => (filter === "pending" ? i.status === "pending_approval" : filter === "approved" ? i.status === "approved" : filter === "quotes" ? i.selectedForQuotes : filter === "favorites" ? i.favorite : true));
  const offers = cmp ? [...cmp.groups.flatMap((g) => g.offers)] : [];
  const field = (k: keyof typeof form) => ({ value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value })) });

  return (
    <div className={styles.layout}>
      <aside className={styles.filters}>
        <strong>Materiales propios ({items.length})</strong>
        <div className={styles.row}>
          <input className={`${styles.control} ${styles.search}`} placeholder="Nuevo material…" value={name} onChange={(e) => setName(e.target.value)} aria-label="Nombre del nuevo material" />
          <Button size="sm" disabled={!name.trim()} onClick={create}>Crear</Button>
        </div>
        <select className={styles.control} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="Filtrar materiales">
          <option value="all">Todos</option>
          <option value="pending">Pendientes de aprobación</option>
          <option value="approved">Aprobados</option>
          <option value="quotes">Seleccionados para presupuestar</option>
          <option value="favorites">Favoritos</option>
        </select>
        <div className={styles.facet} style={{ maxHeight: "none" }}>
          {visible.length === 0 && <span className={styles.muted}>No hay materiales con este filtro. Créalos aquí o desde una oferta del catálogo («Crear material propio»).</span>}
          {visible.map((i) => (
            <div key={i.id} className={styles.row} style={{ flexWrap: "nowrap" }}>
              <button type="button" className={styles.facetBtn} style={{ flex: 1 }} aria-pressed={sel === i.id} onClick={() => open(i.id)}>
                <span>
                  {i.favorite ? "★ " : ""}
                  {i.name}
                  <span className={styles.muted}> · {i.woSku ?? MATERIAL_STATUS_LABEL[i.status]}</span>
                </span>
                <span className={styles.facetCount}>{i.offerCount}</span>
              </button>
              <button type="button" className={styles.star} aria-pressed={i.favorite} aria-label="Favorito" onClick={() => save({ flags: { favorite: !i.favorite } }, "Favorito actualizado", i.id)}>
                {i.favorite ? "★" : "☆"}
              </button>
            </div>
          ))}
        </div>
      </aside>

      <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        {!cmp && <p className={styles.muted}>Elige un material para ver y comparar las ofertas equivalentes de distintos proveedores.</p>}
        {cmp && m && (
          <>
            <h2 style={{ margin: 0 }}>
              {m.name} <Badge tone={m.status === "approved" ? "success" : "warning"}>{MATERIAL_STATUS_LABEL[m.status]}</Badge> {m.woSku ? <Badge tone="success">{m.woSku}</Badge> : <Badge tone="outline">SKU sin asignar</Badge>} {m.fcReference && <Badge tone="outline">FC {m.fcReference}</Badge>}
            </h2>
            <div className={styles.row}>
              {m.status !== "approved" && <Button onClick={() => save({ approve: true }, "Material aprobado")}>Aprobar material</Button>}
              <label className={styles.checkRow} title={m.status !== "approved" ? "Aprueba antes el material" : ""}>
                <input type="checkbox" checked={m.selectedForQuotes} disabled={m.status !== "approved" && !m.selectedForQuotes} onChange={(e) => save({ flags: { selectedForQuotes: e.target.checked } }, e.target.checked ? "Material seleccionado para presupuestar" : "Material retirado de presupuestos")} /> Seleccionado para presupuestar
              </label>
              <label className={styles.checkRow}>
                <input type="checkbox" checked={m.favorite} onChange={(e) => save({ flags: { favorite: e.target.checked } }, "Favorito actualizado")} /> ★ Favorito
              </label>
              {m.approvedAt && <span className={styles.muted}>Aprobado por {m.approvedBy} el {fmtDate(m.approvedAt)}</span>}
            </div>
            {row && !row.quoteReadiness.ready && <span className={styles.warnText}>Aún no se puede presupuestar: {row.quoteReadiness.issues.join(" · ")}.</span>}

            <h3>Comparación de ofertas</h3>
            {offers.length === 0 && <p className={styles.muted}>Ninguna oferta vinculada todavía. Vincúlalas desde la ficha del producto en el catálogo.</p>}
            {cmp.groups.map((g) => (
              <div key={g.key} className={styles.compareBox}>
                <strong>
                  {g.comparable ? "Comparables entre sí" : "NO comparables (falta confirmar)"}: {g.currency ?? "moneda sin confirmar"} · {g.priceUnit ? `por ${g.priceUnit}` : "unidad sin confirmar"} · {taxLabel(g.taxIncluded)}
                </strong>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead><tr><th>Proveedor</th><th>Producto</th><th className={styles.num}>Precio publicado</th><th>Para presupuestar</th><th>Último cambio</th><th /></tr></thead>
                    <tbody>
                      {g.offers.map((o) => (
                        <tr key={o.id}>
                          <td>{o.supplierName}</td>
                          <td>{o.name} {o.id === m.preferredOfferId && <Badge tone="brand">Preferida</Badge>} {o.cheapest && <Badge tone="success">Más barata</Badge>}</td>
                          <td className={styles.num}>{formatPrice(o)}</td>
                          <td>{o.readiness.ready ? <Badge tone="success">Confirmada</Badge> : <span title={o.readiness.issues.join(" · ")}><Badge tone="warning">{o.readiness.issues[0]}</Badge></span>}</td>
                          <td>{fmtDate(o.lastPriceChangeAt)}</td>
                          <td><Button size="sm" variant="ghost" onClick={() => save({ preferredOfferId: o.id }, "Oferta preferida actualizada")}>Preferir</Button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
            {cmp.groups.length > 1 && <Notice tone="warning">Hay ofertas con distinta unidad, moneda o IVA: no se mezclan.</Notice>}

            <h3>Datos del material</h3>
            <div className={styles.formGrid}>
              <label><span className={styles.muted}>Nombre</span><input className={styles.control} style={{ width: "100%" }} {...field("name")} /></label>
              <label><span className={styles.muted}>Categoría</span><input className={styles.control} style={{ width: "100%" }} {...field("category")} /></label>
              <label><span className={styles.muted}>Unidad comercial</span><input className={styles.control} style={{ width: "100%" }} {...field("unit")} placeholder="m2, ml, unit…" /></label>
              <label><span className={styles.muted}>Precio de venta Wood Origen (€)</span><input className={styles.control} style={{ width: "100%" }} inputMode="decimal" {...field("salePrice")} placeholder="Decisión interna" /></label>
            </div>
            <label><span className={styles.muted}>Notas internas (nunca se copian a la web)</span><textarea className={styles.control} style={{ width: "100%" }} rows={2} {...field("notes")} /></label>
            <div className={styles.row}>
              <Button onClick={() => save({ name: form.name, category: form.category || null, unit: form.unit || null, notes: form.notes, salePrice: form.salePrice || null }, "Material guardado")}>Guardar</Button>
              {m.salePrice && <span className={styles.muted}>Venta actual: {formatMoney(m.salePrice, "EUR")}</span>}
            </div>

            <h3>Identificadores independientes</h3>
            <p className={styles.muted}>La referencia FC del dossier, el SKU propio y las referencias de cada proveedor son identificadores distintos: ninguno sustituye a otro y nunca se generan solos. Consulta antes el catálogo maestro para no duplicar códigos.</p>
            {row?.identifiers && (row.identifiers.catalogCode || row.identifiers.fcReference || row.identifiers.proposedWoSku) && (
              <p className={styles.muted}>Propuestos por la oferta preferida (sin aprobar): catálogo {row.identifiers.catalogCode ?? "—"} · FC {row.identifiers.fcReference ?? "—"} · SKU WO {row.identifiers.proposedWoSku ?? "—"}</p>
            )}
            <div className={styles.formGrid}>
              <label><span className={styles.muted}>SKU Wood Origen</span><input className={styles.control} style={{ width: "100%" }} {...field("woSku")} placeholder="p. ej. WO-TAR-0001" /></label>
              <label><span className={styles.muted}>Referencia comercial FC (dossier)</span><input className={styles.control} style={{ width: "100%" }} {...field("fcReference")} /></label>
              <Button variant="secondary" disabled={!form.woSku} onClick={() => save({ approveSku: { woSku: form.woSku, fcReference: form.fcReference || null } }, "SKU / FC aprobados")}>Aprobar SKU / FC</Button>
            </div>
            {m.skuApprovedAt && <p className={styles.muted}>Aprobado por {m.skuApprovedBy} el {fmtDate(m.skuApprovedAt)}.</p>}

            <h3>Nivel 2 → presupuesto (Mi Taller)</h3>
            <div className={styles.compareBox}>
              <div className={styles.row}>
                <label><span className={styles.muted}>Cantidad ({m.unit ?? "unidad"})</span> <input className={styles.control} style={{ width: 100 }} value={qty} onChange={(e) => setQty(e.target.value)} inputMode="decimal" /></label>
                <Button size="sm" variant="secondary" onClick={previewLine}>Ver línea de presupuesto</Button>
              </div>
              {line && (
                <p>
                  <strong>{line.concept}</strong> — {line.quantity} {line.unit} × {formatMoney(line.unitPrice, "EUR")} = <strong>{formatMoney(line.subtotalAmount, "EUR")}</strong> (sin IVA).{" "}
                  {line.unitCost ? `Coste confirmado: ${formatMoney(line.unitCost, "EUR")}/${line.unit}.` : <span className={styles.warnText}>Sin coste: {line.costIssues.join("; ")}.</span>}
                </p>
              )}
              <div className={styles.row}>
                <input className={`${styles.control} ${styles.search}`} placeholder="ID del cliente en Mi Taller" value={customerId} onChange={(e) => setCustomerId(e.target.value)} aria-label="ID del cliente" />
                <Button size="sm" disabled={!customerId || !line} onClick={draftEstimate}>Crear presupuesto en borrador</Button>
              </div>
              <span className={styles.muted}>Solo se usan materiales aprobados y seleccionados, con precio de venta y unidad definidos. Se crea un presupuesto NUEVO en borrador; los existentes no se tocan.</span>
            </div>

            <h3>Nivel 3 → producto web (borrador)</h3>
            <div className={styles.compareBox}>
              {m.webProductId ? (
                <p>Ya existe un borrador de producto web de este material. Complétalo y publícalo desde <strong>Contenido › Productos</strong>.</p>
              ) : (
                <div className={styles.row}>
                  <select className={styles.control} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label="Categoría web">
                    {webCategories.map((c) => (<option key={c.id} value={c.id}>{c.label}</option>))}
                  </select>
                  <Button size="sm" disabled={m.status !== "approved" || !categoryId} onClick={webDraft}>Crear borrador de producto web</Button>
                </div>
              )}
              <span className={styles.muted}>Nunca se publica solo ni expone costes: el proveedor y sus referencias van en campos internos. Sin descripción no se podrá publicar. {m.status !== "approved" && "Requiere el material aprobado."}</span>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
