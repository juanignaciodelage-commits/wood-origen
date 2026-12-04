"use client";

import { useEffect, useState } from "react";
import type { OfferGroup, ProductCard } from "@/core/application/purchasing/purchasing-admin-service";
import { Badge, Button, Notice } from "@/ui/primitives";
import { api } from "../utils";
import { AVAILABILITY_LABEL, formatPrice, taxLabel } from "./format";
import styles from "./purchasing.module.css";

interface Result {
  groups: OfferGroup[];
  withoutPrice: ProductCard[];
  count: number;
}

/** Comparación de las ofertas seleccionadas: solo agrupa y destaca lo realmente comparable (misma moneda, unidad e IVA confirmados). */
export function CompareDialog({ ids, onClose }: { ids: string[]; onClose: () => void }) {
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void api<Result>("/api/v1/admin/purchasing/compare", { method: "POST", json: { ids } }).then((r) => (r.ok && r.data ? setData(r.data) : setError(r.error?.message ?? "No se pudo comparar")));
  }, [ids]);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label="Comparar ofertas" onClick={(e) => e.stopPropagation()}>
        <div className={styles.drawerHead}>
          <h2>Comparar ofertas ({ids.length})</h2>
          <Button size="sm" variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </div>
        {error && <Notice tone="danger">{error}</Notice>}
        {!data && !error && <p>Cargando…</p>}
        {data?.groups.map((g) => (
          <div key={g.key} className={styles.compareBox}>
            <strong>
              {g.comparable ? "Comparables entre sí" : "NO comparables (falta confirmar datos)"} · {g.currency ?? "moneda sin confirmar"} · {g.priceUnit ? `por ${g.priceUnit}` : "unidad sin confirmar"} · {taxLabel(g.taxIncluded)}
            </strong>
            {!g.comparable && <span className={styles.warnText}>No se marca ninguna oferta como «la más barata» porque los importes pueden no referirse a lo mismo.</span>}
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Proveedor</th>
                    <th>Producto</th>
                    <th className={styles.num}>Precio publicado</th>
                    <th>Disponibilidad</th>
                    <th>Para presupuestar</th>
                  </tr>
                </thead>
                <tbody>
                  {g.offers.map((o) => (
                    <tr key={o.id}>
                      <td>{o.supplierName}</td>
                      <td>
                        {o.name} {o.cheapest && <Badge tone="success">Más barata</Badge>}
                      </td>
                      <td className={styles.num}>{formatPrice(o)}</td>
                      <td>{AVAILABILITY_LABEL[o.availability]}</td>
                      <td>{o.readiness.ready ? <Badge tone="success">Confirmada</Badge> : <span title={o.readiness.issues.join(" · ")}><Badge tone="warning">{o.readiness.issues[0]}</Badge></span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
        {data && data.withoutPrice.length > 0 && <p className={styles.muted}>Sin precio publicado: {data.withoutPrice.map((o) => `${o.supplierName} · ${o.name}`).join("; ")}</p>}
        {data && data.groups.length > 1 && <Notice tone="warning">Hay ofertas con distinta unidad, moneda o IVA: no se mezclan en una misma tabla.</Notice>}
        <p className={styles.muted}>Para vincular ofertas equivalentes a un mismo material propio, crea el material desde una de ellas y vincula las demás desde su ficha.</p>
      </aside>
    </div>
  );
}
