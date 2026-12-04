"use client";

import { useCallback, useEffect, useState } from "react";
import type { ProductCard, PurchasingAdminService } from "@/core/application/purchasing/purchasing-admin-service";
import { Badge, Button, Notice } from "@/ui/primitives";
import { api } from "../utils";
import { AVAILABILITY_LABEL, fmtDate, formatMoney, formatPrice, PRICE_STATUS_LABEL, taxLabel } from "./format";
import styles from "./purchasing.module.css";

type Detail = Awaited<ReturnType<PurchasingAdminService["getProductDetail"]>>;
export interface MaterialOption {
  id: string;
  name: string;
  woSku: string | null;
  fcReference?: string | null;
  salePrice: string | null;
}

function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return <p className={styles.muted}>Aún no hay suficientes observaciones para dibujar la evolución.</p>;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const d = points.map((p, i) => `${(i / (points.length - 1)) * 300},${60 - ((p - min) / span) * 50}`).join(" ");
  return (
    <svg className={styles.spark} viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label="Evolución del precio publicado">
      <polyline points={d} fill="none" stroke="var(--color-brand)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function ProductDrawer({ id, materials, onClose, onChanged }: { id: string; materials: MaterialOption[]; onClose: () => void; onChanged: () => void }) {
  const [d, setD] = useState<Detail | null>(null);
  const [msg, setMsg] = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const [cost, setCost] = useState("");
  const [materialId, setMaterialId] = useState("");
  const [unit, setUnit] = useState("");
  const [tax, setTax] = useState<"" | "yes" | "no">("");
  const [verified, setVerified] = useState(false);

  const load = useCallback(async () => {
    const res = await api<Detail>(`/api/v1/admin/purchasing/products/${id}`);
    if (res.ok && res.data) {
      setD(res.data);
      setCost(res.data.product.professionalCost?.amount ?? "");
      setMaterialId(res.data.product.canonicalMaterialId ?? "");
      setUnit(res.data.product.priceConfirmation?.priceUnit ?? "");
      setVerified(res.data.product.priceConfirmation?.priceVerified ?? false);
    } else setMsg({ tone: "danger", text: res.error?.message ?? "No se pudo cargar" });
  }, [id]);
  useEffect(() => {
    void load();
  }, [load]);

  async function patch(body: unknown, ok = "Guardado") {
    const res = await api<Detail>(`/api/v1/admin/purchasing/products/${id}`, { method: "PATCH", json: body });
    if (res.ok && res.data) {
      setD(res.data);
      setMsg({ tone: "success", text: ok });
      onChanged();
    } else setMsg({ tone: "danger", text: res.error?.message ?? "Error" });
  }

  async function createMaterial() {
    if (!d) return;
    const res = await api(`/api/v1/admin/purchasing/materials`, { method: "POST", json: { name: d.product.data.name, fromProductId: id } });
    if (res.ok) {
      setMsg({ tone: "success", text: "Material propio creado y vinculado, PENDIENTE DE APROBACIÓN (sin SKU ni FC). Apruébalo en Compras › Materiales." });
      onChanged();
      await load();
    } else setMsg({ tone: "danger", text: res.error?.message ?? "Error" });
  }

  async function linkEquivalent(otherId: string) {
    const res = await api(`/api/v1/admin/purchasing/products/${otherId}`, { method: "PATCH", json: { canonicalMaterialId: d?.product.canonicalMaterialId } });
    setMsg(res.ok ? { tone: "success", text: "Oferta vinculada al mismo material" } : { tone: "danger", text: res.error?.message ?? "Error" });
    onChanged();
    await load();
  }

  const p = d?.product;
  const data = p?.data;
  const material = materials.find((m) => m.id === p?.canonicalMaterialId);
  const prices = (d?.history ?? []).filter((h) => h.amount !== null).map((h) => Number(h.amount));
  const showImages = d ? d.card.imageUrl !== null : false;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label="Ficha de producto del proveedor" onClick={(e) => e.stopPropagation()}>
        {!d || !p || !data ? (
          <p>{msg ? msg.text : "Cargando…"}</p>
        ) : (
          <>
            <div className={styles.drawerHead}>
              <div>
                <h2>{data.name}</h2>
                <span className={styles.muted}>
                  {d.supplier.name} · ref. {data.originalReference ?? "—"} · id {p.externalId}
                </span>
              </div>
              <Button size="sm" variant="secondary" onClick={onClose}>
                Cerrar
              </Button>
            </div>
            {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}

            <div className={styles.row}>
              {p.status === "absent" && <Badge tone="warning">No aparece en la última extracción completa</Badge>}
              <Badge tone={d.card.validation === "valid" ? "success" : d.card.validation === "warnings" ? "warning" : "danger"}>Datos: {d.card.validation === "valid" ? "completos" : d.card.validation === "warnings" ? "con avisos" : "inválidos"}</Badge>
              <Badge>{AVAILABILITY_LABEL[data.availability.status]}</Badge>
              <a href={data.url} target="_blank" rel="noopener noreferrer">
                Ver en la web del proveedor ↗
              </a>
            </div>

            {showImages && data.images.length > 0 && (
              <>
                <div className={styles.gallery}>
                  {data.images.map((im) => (
                    // Fotos del proveedor: solo consulta interna (no se descargan ni se publican).
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={im.url} src={im.url} alt={im.alt ?? data.name} referrerPolicy="no-referrer" loading="lazy" />
                  ))}
                </div>
                <p className={styles.muted}>Fotografías del proveedor, solo para consulta interna. No se publican en la web sin su autorización.</p>
              </>
            )}

            <div className={styles.three}>
              <div className={styles.priceBox} data-kind="public">
                <span className={styles.muted}>Precio público del proveedor</span>
                <strong className={styles.price}>{formatPrice(d.card)}</strong>
                <span className={styles.priceNote}>{taxLabel(data.pricing.supplierPublic.taxIncluded)}</span>
              </div>
              <div className={styles.priceBox} data-kind="cost">
                <span className={styles.muted}>Coste profesional confirmado</span>
                <strong className={styles.price}>{p.professionalCost ? formatMoney(p.professionalCost.amount, p.professionalCost.currency) : "Sin confirmar"}</strong>
                <span className={styles.priceNote}>{p.professionalCost ? `por ${p.professionalCost.confirmedBy} · ${fmtDate(p.professionalCost.confirmedAt)}` : "Solo uso interno"}</span>
              </div>
              <div className={styles.priceBox} data-kind="sale">
                <span className={styles.muted}>Precio de venta Wood Origen</span>
                <strong className={styles.price}>{material?.salePrice ? formatMoney(material.salePrice, "EUR") : "Sin definir"}</strong>
                <span className={styles.priceNote}>{material ? `del material «${material.name}»` : "Vincula un material para fijarlo"}</span>
              </div>
            </div>

            <div className={styles.compareBox}>
              <div className={styles.row}>
                <strong>Preparación para presupuestar:</strong>
                {d.card.readiness.ready ? <Badge tone="success">Confirmada</Badge> : <Badge tone="warning">Datos por confirmar</Badge>}
                <Badge tone="outline">{PRICE_STATUS_LABEL[p.priceStatus]}{p.priceAsOf ? ` (${new Date(p.priceAsOf).toLocaleDateString("es-ES")})` : ""}</Badge>
              </div>
              {!d.card.readiness.ready && <span className={styles.warnText}>No se usará automáticamente para calcular presupuestos: {d.card.readiness.issues.join(" · ")}.</span>}
              <div className={styles.formGrid}>
                <label>
                  <span className={styles.muted}>Unidad del precio</span>
                  <input className={styles.control} style={{ width: "100%" }} value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="m2, ml, unit…" />
                </label>
                <label>
                  <span className={styles.muted}>IVA</span>
                  <select className={styles.control} style={{ width: "100%" }} value={tax} onChange={(e) => setTax(e.target.value as "" | "yes" | "no")}>
                    <option value="">Sin cambios ({taxLabel(d.card.taxIncluded)})</option>
                    <option value="yes">IVA incluido</option>
                    <option value="no">Sin IVA</option>
                  </select>
                </label>
                <label className={styles.checkRow}>
                  <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} /> He comprobado que la tarifa está vigente
                </label>
              </div>
              <div className={styles.row}>
                <Button size="sm" variant="secondary" onClick={() => patch({ confirmPricing: { priceUnit: unit || null, taxIncluded: tax === "" ? undefined : tax === "yes", priceVerified: verified } }, "Datos confirmados")}>
                  Confirmar unidad / IVA / vigencia
                </Button>
              </div>
            </div>

            <div className={styles.formGrid}>
              <label>
                <span className={styles.muted}>Coste profesional (importe)</span>
                <input className={styles.control} style={{ width: "100%" }} inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="p. ej. 180,00" />
              </label>
              <div className={styles.row}>
                <Button size="sm" onClick={() => patch({ professionalCost: cost ? { amount: cost, currency: data.pricing.supplierPublic.currency ?? "EUR", priceUnit: data.pricing.supplierPublic.priceUnit, taxIncluded: data.pricing.supplierPublic.taxIncluded } : null }, "Coste actualizado")}>
                  Guardar coste
                </Button>
              </div>
            </div>

            <div className={styles.row}>
              <label className={styles.checkRow}>
                <input type="checkbox" checked={p.favorite} onChange={(e) => patch({ favorite: e.target.checked })} /> ★ Favorito
              </label>
              <label className={styles.checkRow}>
                <input type="checkbox" checked={p.selectedForQuotes} onChange={(e) => patch({ selectedForQuotes: e.target.checked })} /> Disponible para presupuestos
              </label>
              <label className={styles.checkRow} title={p.canonicalMaterialId ? "" : "Vincula antes un material canónico"}>
                <input type="checkbox" checked={p.approvedForWeb} disabled={!p.canonicalMaterialId && !p.approvedForWeb} onChange={(e) => patch({ approvedForWeb: e.target.checked })} /> Aprobado para la web
              </label>
            </div>
            <p className={styles.muted}>«Aprobado para la web» solo deja la marca: nada se publica automáticamente. La publicación sigue el flujo de Productos.</p>

            <h3>Material canónico Wood Origen</h3>
            <div className={styles.row}>
              <select className={styles.control} value={materialId} onChange={(e) => setMaterialId(e.target.value)} aria-label="Material canónico">
                <option value="">— Sin vincular —</option>
                {materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} {m.woSku ? `(${m.woSku})` : ""}
                  </option>
                ))}
              </select>
              <Button size="sm" variant="secondary" onClick={() => patch({ canonicalMaterialId: materialId || null }, materialId ? "Vinculado" : "Desvinculado")}>
                {materialId ? "Vincular" : "Desvincular"}
              </Button>
              {!p.canonicalMaterialId && (
                <Button size="sm" variant="secondary" onClick={createMaterial}>
                  Crear material desde este producto
                </Button>
              )}
            </div>

            {d.equivalents.length > 0 && (
              <>
                <h3>Ofertas posiblemente equivalentes (otros proveedores)</h3>
                <ul className={styles.runs}>
                  {d.equivalents.map((e) => (
                    <li key={e.id} className={styles.row}>
                      <span>
                        <strong>{e.supplierName}</strong> · {e.name} · {formatPrice(e)}
                      </span>
                      {p.canonicalMaterialId && e.canonical?.id !== p.canonicalMaterialId && (
                        <Button size="sm" variant="ghost" onClick={() => linkEquivalent(e.id)}>
                          Vincular al mismo material
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
                <p className={styles.muted}>Es solo una sugerencia por parecido de nombre: confirma que son realmente equivalentes antes de vincular.</p>
              </>
            )}

            <h3>Historial de precios publicado</h3>
            <Sparkline points={prices} />
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th className={styles.num}>Anterior</th>
                    <th className={styles.num}>Nuevo</th>
                    <th>Origen</th>
                  </tr>
                </thead>
                <tbody>
                  {[...d.history].reverse().map((h) => (
                    <tr key={h.id}>
                      <td>{fmtDate(h.observedAt)}</td>
                      <td className={styles.num}>{h.previousAmount ? formatMoney(h.previousAmount, h.currency) : "—"}</td>
                      <td className={styles.num}>{formatMoney(h.amount, h.currency)}</td>
                      <td>{h.source === "sync" ? "Sincronización" : h.source === "import" ? "Tarifa importada" : "Manual"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3>Datos normalizados</h3>
            <dl className={styles.kv}>
              <dt>Categorías</dt>
              <dd>{data.categories.map((c) => c.name).join(" › ") || "—"}</dd>
              <dt>Material / especie</dt>
              <dd>{[data.attributes.material, data.attributes.species].filter(Boolean).join(" · ") || "—"}</dd>
              <dt>Tratamiento / perfil</dt>
              <dd>{[data.attributes.treatment, data.attributes.profile].filter(Boolean).join(" · ") || "—"}</dd>
              <dt>Dimensiones</dt>
              <dd>{data.dimensions.label ?? "—"}</dd>
              <dt>Unidad de precio</dt>
              <dd>{data.pricing.supplierPublic.priceUnit ?? "no indicada por el proveedor"}</dd>
              <dt>Primera vez / último cambio</dt>
              <dd>
                {fmtDate(p.firstSeenAt)} / {fmtDate(p.lastChangedAt)}
              </dd>
              <dt>Fuente</dt>
              <dd>
                {data.extraction.source.adapter} v{data.extraction.source.adapterVersion} ({data.extraction.source.kind}) · {fmtDate(data.extraction.extractedAt)}
              </dd>
              <dt>Identificadores</dt>
              <dd>
                Proveedor: {data.originalReference ?? "—"} (id {p.externalId}) · Catálogo: {p.identifiers.catalogCode ?? "—"} · FC: {material?.fcReference ?? p.identifiers.fcReference ?? "—"} · SKU WO: {material?.woSku ?? "sin asignar"}
              </dd>
            </dl>
            {p.identifiers.master && (
              <dl className={styles.kv}>
                <dt>Excel maestro</dt>
                <dd>
                  {p.identifiers.master.fileName} · hoja {p.identifiers.master.sheet}
                  {p.identifiers.master.groupCode ? ` · alternativa del material ${p.identifiers.master.groupCode}` : ""}
                </dd>
                <dt>Tarifa de referencia</dt>
                <dd>
                  {formatMoney(p.identifiers.master.amount, "EUR")} {p.identifiers.master.taxIncluded === false ? "sin IVA" : p.identifiers.master.taxIncluded ? "con IVA" : "(IVA sin confirmar)"}
                  {p.identifiers.master.unit ? ` / ${p.identifiers.master.unit}` : ""} · {p.identifiers.master.priceState ?? "estado sin indicar"} · {fmtDate(p.identifiers.master.asOf)} (solo referencia: no es el precio publicado ni el coste confirmado)
                </dd>
                {p.identifiers.master.dossierLink && (
                  <>
                    <dt>Dossier</dt>
                    <dd>{p.identifiers.master.dossierLink}{p.identifiers.master.dossierPage ? ` · pág. ${p.identifiers.master.dossierPage}` : ""}</dd>
                  </>
                )}
                {p.identifiers.master.equivalence && (
                  <>
                    <dt>Equivalencia</dt>
                    <dd>{p.identifiers.master.equivalence}{p.identifiers.master.availability ? ` · ${p.identifiers.master.availability}` : ""}</dd>
                  </>
                )}
              </dl>
            )}
            {data.specs.length > 0 && (
              <dl className={styles.kv}>
                {data.specs.map((s) => (
                  <div key={s.label} style={{ display: "contents" }}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {data.description && <p style={{ fontSize: "var(--font-size-sm)" }}>{data.description}</p>}
            {data.extraction.validation.issues.length > 0 && (
              <Notice tone="warning">
                Avisos de validación: {data.extraction.validation.issues.join("; ")}.
              </Notice>
            )}
            {data.accessories.length > 0 && (
              <>
                <h3>Accesorios relacionados ({data.accessories.length})</h3>
                <ul className={styles.runs}>
                  {data.accessories.map((a) => (
                    <li key={`${a.externalId}-${a.name}`}>
                      {a.name} — {a.publicPrice ? formatMoney(a.publicPrice, data.pricing.supplierPublic.currency) : "sin precio"}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </aside>
    </div>
  );
}

export type { ProductCard };
