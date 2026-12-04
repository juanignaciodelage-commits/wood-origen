"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { ProductCard, ProductPage } from "@/core/application/purchasing/purchasing-admin-service";
import { GROUP_LABEL, PRODUCT_GROUPS, PRODUCT_SORTS, SORT_LABEL } from "@/core/domain/purchasing/catalog-query";
import { Badge, Button, Notice } from "@/ui/primitives";
import { api } from "../utils";
import { AVAILABILITY_LABEL, fmtDate, formatPrice, taxLabel } from "./format";
import { CompareDialog } from "./CompareDialog";
import { ProductDrawer, type MaterialOption } from "./ProductDrawer";
import { toSearchParams } from "./query";
import styles from "./purchasing.module.css";

interface Filters {
  q: string;
  supplierId: string;
  category: string;
  species: string;
  material: string;
  availability: string;
  link: string;
  status: string;
  favorite: boolean;
  selected: boolean;
  priceChanged: boolean;
  approvedForWeb: string;
  readiness: string;
  priceMin: string;
  priceMax: string;
  sort: string;
  dir: "asc" | "desc";
  group: string;
  view: "cards" | "table";
}

const INITIAL: Filters = { q: "", supplierId: "", category: "", species: "", material: "", availability: "", link: "", status: "", favorite: false, selected: false, priceChanged: false, approvedForWeb: "", readiness: "", priceMin: "", priceMax: "", sort: "name", dir: "asc", group: "none", view: "cards" };
const PAGE_SIZE = 48;

function Facet({ title, values, current, onPick, labelOf }: { title: string; values: { value: string; count: number }[]; current: string; onPick: (v: string) => void; labelOf?: (v: string) => string }) {
  if (values.length === 0) return null;
  return (
    <div>
      <div className={styles.filterTitle}>{title}</div>
      <div className={styles.facet}>
        {values.map((v) => (
          <button key={v.value} type="button" className={styles.facetBtn} aria-pressed={current === v.value} onClick={() => onPick(current === v.value ? "" : v.value)}>
            <span>{labelOf ? labelOf(v.value) : v.value}</span>
            <span className={styles.facetCount}>{v.count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function CatalogBrowser({ materials, webCategories = [], onMaterialsChanged }: { materials: MaterialOption[]; webCategories?: { id: string; label: string }[]; onMaterialsChanged?: () => void }) {
  const [f, setF] = useState<Filters>(INITIAL);
  const [categoryId, setCategoryId] = useState(webCategories[0]?.id ?? "");
  const [marginPct, setMarginPct] = useState("30");
  const [assumeUnit, setAssumeUnit] = useState("");
  const [sentToProducts, setSentToProducts] = useState(false);
  const [sending, setSending] = useState(false);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ProductPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [comparing, setComparing] = useState<string[] | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const params = useMemo(
    () => ({ q: f.q, supplierId: f.supplierId, category: f.category, species: f.species, material: f.material, availability: f.availability, link: f.link, status: f.status, favorite: f.favorite, selected: f.selected, priceChanged: f.priceChanged, approvedForWeb: f.approvedForWeb, readiness: f.readiness, priceMin: f.priceMin, priceMax: f.priceMax, sort: f.sort, dir: f.dir, group: f.group === "none" ? "" : f.group }),
    [f],
  );

  const load = useCallback(async () => {
    setLoading(true);
    const sp = toSearchParams({ ...params, page, pageSize: PAGE_SIZE });
    const res = await api<ProductPage>(`/api/v1/admin/purchasing/products?${sp}`);
    setLoading(false);
    if (res.ok && res.data) {
      setData(res.data);
      setError(null);
    } else setError(res.error?.message ?? "No se pudo cargar el catálogo");
  }, [params, page]);

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => void load(), f.q ? 250 : 0);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
  }, [load, f.q]);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => {
    setF((cur) => ({ ...cur, [k]: v }));
    setPage(1);
  };
  const clear = () => {
    setF({ ...INITIAL, view: f.view, sort: f.sort, dir: f.dir, group: f.group });
    setPage(1);
  };
  const activeFilters = Object.entries(f).filter(([k, v]) => !["sort", "dir", "group", "view"].includes(k) && v !== "" && v !== false).length;

  async function toggleFav(c: ProductCard) {
    const res = await api(`/api/v1/admin/purchasing/products/${c.id}`, { method: "PATCH", json: { favorite: !c.favorite } });
    if (res.ok) void load();
  }

  async function bulk(patch: { favorite?: boolean; selectedForQuotes?: boolean }) {
    const res = await api<{ updated: number }>(`/api/v1/admin/purchasing/products`, { method: "PATCH", json: { ids: [...picked], patch } });
    setSentToProducts(false);
    setMsg(res.ok ? `${res.data?.updated} productos actualizados` : (res.error?.message ?? "Error"));
    setPicked(new Set());
    void load();
  }

  async function sendToProducts() {
    setSending(true);
    setMsg(null);
    type R = { outcome: "created" | "updated" | "existing" | "error"; name: string; message: string | null; priced: boolean; imagesSaved: number; imagesFailed: number };
    const res = await api<{ results: R[] }>(`/api/v1/admin/purchasing/products/web-drafts`, { method: "POST", json: { ids: [...picked], categoryId, marginPct, assumeUnit } });
    setSending(false);
    if (!res.ok || !res.data) {
      setSentToProducts(false);
      setMsg(res.error?.message ?? "No se pudo enviar a Productos");
      return;
    }
    const rs = res.data.results;
    const count = (o: string) => rs.filter((r) => r.outcome === o).length;
    const errors = rs.filter((r) => r.outcome === "error");
    const ok = rs.filter((r) => r.outcome !== "error");
    const priced = ok.filter((r) => r.priced).length;
    const imgs = rs.reduce((n, r) => n + r.imagesSaved, 0);
    const imgFail = rs.reduce((n, r) => n + r.imagesFailed, 0);
    setSentToProducts(ok.length > 0);
    setMsg(
      `${count("created")} enviados a Productos como borrador` +
        (count("updated") ? `, ${count("updated")} completados con más datos` : "") +
        (count("existing") ? `, ${count("existing")} ya estaban allí (sin tocar)` : "") +
        `. Con precio de venta: ${priced}. Sin precio de venta: ${ok.length - priced} (el coste queda en su ficha interna; falta unidad/IVA fiable)` +
        `. Imágenes copiadas: ${imgs}${imgFail ? ` (${imgFail} no se pudieron descargar)` : ""}` +
        (errors.length ? `. ${errors.length} con error (${errors.slice(0, 3).map((r) => `${r.name}: ${r.message}`).join("; ")})` : "") +
        ". No se ha publicado nada.",
    );
    setPicked(new Set());
  }
  async function createMaterialFromPick() {
    const id = [...picked][0];
    const res = await api(`/api/v1/admin/purchasing/materials`, { method: "POST", json: { name: "", fromProductId: id } });
    setSentToProducts(false);
    setMsg(res.ok ? "Material propio creado, PENDIENTE DE APROBACIÓN (Compras › Materiales)." : (res.error?.message ?? "Error"));
    setPicked(new Set());
    void load();
    onMaterialsChanged?.();
  }

  const togglePick = (id: string) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const exportHref = `/api/v1/admin/purchasing/export?${toSearchParams({ ...params, sort: f.sort })}`;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  const renderCard = (c: ProductCard) => (
    <article key={c.id} className={styles.card} data-selected={picked.has(c.id)} data-absent={c.status === "absent"}>
      <div className={styles.cardTools}>
        <input type="checkbox" className={styles.pickBox} checked={picked.has(c.id)} onChange={() => togglePick(c.id)} aria-label={`Seleccionar ${c.name}`} />
        <button type="button" className={styles.star} aria-pressed={c.favorite} aria-label={c.favorite ? "Quitar de favoritos" : "Marcar favorito"} onClick={() => toggleFav(c)}>
          {c.favorite ? "★" : "☆"}
        </button>
      </div>
      <button type="button" className={styles.cardBtn} onClick={() => setOpen(c.id)}>
        <div className={styles.photo}>
          {c.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.imageUrl} alt={c.name} loading="lazy" referrerPolicy="no-referrer" />
          ) : (
            "Sin foto"
          )}
        </div>
        <div className={styles.cardBody}>
          <span className={styles.muted}>{c.supplierName}{c.category ? ` · ${c.category}` : ""}</span>
          <span className={styles.cardName}>{c.name}</span>
          <span className={styles.price}>{formatPrice(c)}</span>
          <span className={styles.priceNote}>
            {c.price !== null && taxLabel(c.taxIncluded)}
            {c.previousPrice && c.price && Number(c.previousPrice) !== Number(c.price) && (
              <span className={Number(c.price) > Number(c.previousPrice) ? styles.up : styles.down}> · antes {c.previousPrice}</span>
            )}
          </span>
          <div className={styles.badges}>
            {c.status === "absent" && <Badge tone="warning">Ausente</Badge>}
            <Badge tone={c.availability === "in_stock" ? "success" : c.availability === "out_of_stock" ? "danger" : "neutral"}>{AVAILABILITY_LABEL[c.availability]}</Badge>
            {c.selectedForQuotes && <Badge tone="brand">Para presupuestos</Badge>}
            {c.approvedForWeb && <Badge tone="success">Web aprobada</Badge>}
            {c.canonical && <Badge tone="outline">{c.canonical.woSku ?? c.canonical.name}</Badge>}
            {c.hasProfessionalCost && <Badge tone="outline">Coste</Badge>}
            {!c.readiness.ready && c.price !== null && (
              <span title={c.readiness.issues.join(" · ")}>
                <Badge tone="warning">Sin confirmar: {c.readiness.issues[0]?.replace(" sin confirmar", "").toLowerCase()}</Badge>
              </span>
            )}
            {c.validation === "invalid" && <Badge tone="danger">Datos inválidos</Badge>}
          </div>
        </div>
      </button>
    </article>
  );

  const withHeads = (items: ProductCard[], render: (c: ProductCard) => React.ReactNode, headWrap: (label: string, count: number) => React.ReactNode) => {
    const out: React.ReactNode[] = [];
    let last: string | null = null;
    for (const c of items) {
      if (c.group !== null && c.group !== last) {
        last = c.group;
        out.push(headWrap(c.group, data?.groups.find((g) => g.value === c.group)?.count ?? 0));
      }
      out.push(render(c));
    }
    return out;
  };

  return (
    <>
      <div className={styles.toolbar}>
        <input className={`${styles.control} ${styles.search}`} type="search" placeholder="Buscar por nombre, referencia, categoría, especie, SKU…" value={f.q} onChange={(e) => set("q", e.target.value)} aria-label="Buscar" />
        <select className={styles.control} value={f.sort} onChange={(e) => set("sort", e.target.value)} aria-label="Ordenar por">
          {PRODUCT_SORTS.map((s) => (
            <option key={s} value={s}>
              Ordenar: {SORT_LABEL[s]}
            </option>
          ))}
        </select>
        <Button size="sm" variant="secondary" onClick={() => set("dir", f.dir === "asc" ? "desc" : "asc")} aria-label="Cambiar sentido del orden">
          {f.dir === "asc" ? "↑ Ascendente" : "↓ Descendente"}
        </Button>
        <select className={styles.control} value={f.group} onChange={(e) => set("group", e.target.value)} aria-label="Agrupar por">
          {PRODUCT_GROUPS.map((g) => (
            <option key={g} value={g}>
              Agrupar: {GROUP_LABEL[g]}
            </option>
          ))}
        </select>
        <Button size="sm" variant={f.view === "cards" ? "primary" : "secondary"} onClick={() => set("view", "cards")}>
          Tarjetas
        </Button>
        <Button size="sm" variant={f.view === "table" ? "primary" : "secondary"} onClick={() => set("view", "table")}>
          Tabla
        </Button>
        <a href={exportHref} download>
          <Button size="sm" variant="secondary">
            Exportar JSON
          </Button>
        </a>
      </div>

      <div className={styles.layout}>
        <aside className={styles.filters} aria-label="Filtros">
          <div className={styles.row} style={{ justifyContent: "space-between" }}>
            <strong>Filtros</strong>
            {activeFilters > 0 && (
              <Button size="sm" variant="ghost" onClick={clear}>
                Quitar ({activeFilters})
              </Button>
            )}
          </div>
          <label className={styles.checkRow}>
            <input type="checkbox" checked={f.favorite} onChange={(e) => set("favorite", e.target.checked)} /> ★ Solo favoritos
          </label>
          <label className={styles.checkRow}>
            <input type="checkbox" checked={f.selected} onChange={(e) => set("selected", e.target.checked)} /> Disponibles para presupuestos
          </label>
          <label className={styles.checkRow}>
            <input type="checkbox" checked={f.priceChanged} onChange={(e) => set("priceChanged", e.target.checked)} /> Con cambio de precio
          </label>
          <div>
            <div className={styles.filterTitle}>Precio publicado (€)</div>
            <div className={styles.rangeRow}>
              <input className={styles.control} inputMode="decimal" placeholder={data?.priceRange.min !== null && data ? String(data.priceRange.min) : "mín"} value={f.priceMin} onChange={(e) => set("priceMin", e.target.value)} aria-label="Precio mínimo" />
              <span>–</span>
              <input className={styles.control} inputMode="decimal" placeholder={data?.priceRange.max !== null && data ? String(data.priceRange.max) : "máx"} value={f.priceMax} onChange={(e) => set("priceMax", e.target.value)} aria-label="Precio máximo" />
            </div>
          </div>
          <div>
            <div className={styles.filterTitle}>Vínculo con material Wood Origen</div>
            <select className={styles.control} style={{ width: "100%" }} value={f.link} onChange={(e) => set("link", e.target.value)} aria-label="Vínculo">
              <option value="">Todos</option>
              <option value="linked">Vinculados</option>
              <option value="unlinked">Sin vincular</option>
            </select>
          </div>
          <div>
            <div className={styles.filterTitle}>Estado en el proveedor</div>
            <select className={styles.control} style={{ width: "100%" }} value={f.status} onChange={(e) => set("status", e.target.value)} aria-label="Estado">
              <option value="">Todos</option>
              <option value="active">Activos</option>
              <option value="absent">Ausentes en la última extracción</option>
            </select>
          </div>
          <div>
            <div className={styles.filterTitle}>Preparación para presupuestar</div>
            <select className={styles.control} style={{ width: "100%" }} value={f.readiness} onChange={(e) => set("readiness", e.target.value)} aria-label="Preparación para presupuestar">
              <option value="">Todas</option>
              <option value="ready">Confirmadas (unidad, IVA y vigencia)</option>
              <option value="unconfirmed">Con datos por confirmar</option>
            </select>
          </div>
          <div>
            <div className={styles.filterTitle}>Aprobación web</div>
            <select className={styles.control} style={{ width: "100%" }} value={f.approvedForWeb} onChange={(e) => set("approvedForWeb", e.target.value)} aria-label="Aprobación web">
              <option value="">Todos</option>
              <option value="1">Aprobados</option>
              <option value="0">Pendientes</option>
            </select>
          </div>
          {data && data.facets.suppliers.length > 1 && <Facet title="Proveedor" values={data.facets.suppliers.map((s) => ({ value: s.id, count: s.count }))} current={f.supplierId} onPick={(v) => set("supplierId", v)} labelOf={(id) => data.facets.suppliers.find((s) => s.id === id)?.name ?? id} />}
          {data && <Facet title="Categoría" values={data.facets.categories} current={f.category} onPick={(v) => set("category", v)} />}
          {data && <Facet title="Especie" values={data.facets.species} current={f.species} onPick={(v) => set("species", v)} />}
          {data && <Facet title="Material" values={data.facets.materials} current={f.material} onPick={(v) => set("material", v)} />}
          {data && <Facet title="Disponibilidad" values={data.facets.availability} current={f.availability} onPick={(v) => set("availability", v)} labelOf={(v) => AVAILABILITY_LABEL[v] ?? v} />}
        </aside>

        <section aria-live="polite">
          {error && <Notice tone="danger">{error}</Notice>}
          {msg && (
            <Notice tone="success">
              {msg}
              {sentToProducts && (
                <>
                  {" "}
                  <Link href="/admin/products">Ver en Productos →</Link>
                </>
              )}
            </Notice>
          )}
          {picked.size > 0 && (
            <div className={styles.toolbar}>
              <strong>{picked.size} seleccionados</strong>
              <select className={styles.control} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label="Categoría web de destino" disabled={webCategories.length === 0}>
                {webCategories.length === 0 && <option value="">Sin categorías web</option>}
                {webCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <label className={styles.muted} title="Precio de venta = coste del proveedor + este margen. El coste nunca se publica.">
                Margen %{" "}
                <input className={styles.control} style={{ width: 64 }} inputMode="decimal" value={marginPct} onChange={(e) => setMarginPct(e.target.value)} aria-label="Margen de venta en porcentaje" />
              </label>
              <select className={styles.control} value={assumeUnit} onChange={(e) => setAssumeUnit(e.target.value)} aria-label="Unidad del precio si el proveedor no la indica" title="Solo se usa si el proveedor no indica la unidad del precio">
                <option value="">Unidad: solo si el proveedor la indica</option>
                <option value="unit">Si falta, precio por unidad (ud.)</option>
                <option value="m2">Si falta, precio por m²</option>
                <option value="ml">Si falta, precio por metro lineal</option>
                <option value="m3">Si falta, precio por m³</option>
              </select>
              <Button size="sm" onClick={sendToProducts} disabled={!categoryId || sending}>
                {sending ? "Enviando (copiando imágenes)…" : `Enviar a Productos (${picked.size})`}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setComparing([...picked])} disabled={picked.size < 2}>
                Comparar ({picked.size})
              </Button>
              <Button size="sm" variant="secondary" onClick={createMaterialFromPick} disabled={picked.size !== 1}>
                Crear material propio (pendiente)
              </Button>
              <Button size="sm" variant="secondary" onClick={() => bulk({ favorite: true })}>
                ★ Marcar favoritos
              </Button>
              <Button size="sm" variant="secondary" onClick={() => bulk({ selectedForQuotes: true })}>
                Disponibilizar para presupuestos
              </Button>
              <Button size="sm" variant="ghost" onClick={() => bulk({ selectedForQuotes: false })}>
                Quitar de presupuestos
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setPicked(new Set())}>
                Limpiar
              </Button>
            </div>
          )}
          <div className={styles.summary}>
            <span>{loading ? "Cargando…" : `${data?.total ?? 0} productos`}</span>
            {data && data.groups.length > 0 && <span>{data.groups.length} grupos</span>}
            {data?.items.length ? (
              <Button size="sm" variant="ghost" onClick={() => setPicked(new Set(data.items.map((i) => i.id)))}>
                Seleccionar esta página
              </Button>
            ) : null}
          </div>

          {data && data.items.length === 0 && <p className={styles.muted}>No hay productos con estos filtros. Si el proveedor aún no se ha sincronizado, usa «Actualizar catálogo» arriba.</p>}

          {data && f.view === "cards" && (
            <div className={styles.grid}>
              {withHeads(data.items, renderCard, (label, count) => (
                <h3 key={`g-${label}`} className={styles.groupHead}>
                  {label} <span className={styles.muted}>({count})</span>
                </h3>
              ))}
            </div>
          )}

          {data && f.view === "table" && (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th />
                    <th>Producto</th>
                    <th>Proveedor</th>
                    <th>Categoría</th>
                    <th>Especie</th>
                    <th className={styles.num}>Precio</th>
                    <th>Disp.</th>
                    <th>Cambio</th>
                    <th>Material WO</th>
                  </tr>
                </thead>
                <tbody>
                  {withHeads(
                    data.items,
                    (c) => (
                      <tr key={c.id}>
                        <td>
                          <input type="checkbox" checked={picked.has(c.id)} onChange={() => togglePick(c.id)} aria-label={`Seleccionar ${c.name}`} />{" "}
                          <button type="button" className={styles.star} style={{ width: 24, height: 24 }} aria-pressed={c.favorite} aria-label="Favorito" onClick={() => toggleFav(c)}>
                            {c.favorite ? "★" : "☆"}
                          </button>
                        </td>
                        <td>
                          <button type="button" className={styles.rowBtn} onClick={() => setOpen(c.id)}>
                            {c.name}
                          </button>
                          <div className={styles.muted}>{c.reference ?? c.externalId}</div>
                        </td>
                        <td>{c.supplierName}</td>
                        <td>{c.category ?? "—"}</td>
                        <td>{c.species ?? "—"}</td>
                        <td className={styles.num}>
                          {formatPrice(c)}
                          <div className={styles.muted}>{c.price ? taxLabel(c.taxIncluded) : ""}</div>
                        </td>
                        <td>{AVAILABILITY_LABEL[c.availability]}</td>
                        <td>{fmtDate(c.lastPriceChangeAt)}</td>
                        <td>{c.canonical ? (c.canonical.woSku ?? c.canonical.name) : "—"}</td>
                      </tr>
                    ),
                    (label, count) => (
                      <tr key={`g-${label}`}>
                        <th colSpan={9}>
                          {label} ({count})
                        </th>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}

          {pages > 1 && (
            <div className={styles.pager}>
              <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                ← Anterior
              </Button>
              <span>
                Página {page} de {pages}
              </span>
              <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
                Siguiente →
              </Button>
            </div>
          )}
        </section>
      </div>

      {comparing && <CompareDialog ids={comparing} onClose={() => setComparing(null)} />}
      {open && (
        <ProductDrawer
          id={open}
          materials={materials}
          onClose={() => setOpen(null)}
          onChanged={() => {
            void load();
            onMaterialsChanged?.();
          }}
        />
      )}
    </>
  );
}
