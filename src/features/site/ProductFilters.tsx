"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Facet, ProductSort } from "@/core/application/public/dto";
import { Icon } from "@/ui/primitives";
import styles from "./listing.module.css";

const SORTS: { value: ProductSort; label: string }[] = [
  { value: "relevance", label: "Más relevantes" },
  { value: "name", label: "Nombre (A–Z)" },
  { value: "price_asc", label: "Precio: menor a mayor" },
  { value: "price_desc", label: "Precio: mayor a menor" },
];

/** Estado de filtros en la URL (compartible, indexable y sin JS de estado global). */
export function ProductFilters({ facets, sort, q, allowPriceSort = true }: { facets: Facet[]; sort: ProductSort; q: string; allowPriceSort?: boolean }) {
  const [open,setOpen]=useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const push = (next: URLSearchParams) => {
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const toggle = (label: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    const key = `attr.${label}`;
    const current = next.getAll(key);
    next.delete(key);
    (current.includes(value) ? current.filter((v) => v !== value) : [...current, value]).forEach((v) => next.append(key, v));
    push(next);
  };

  const hasFilters = [...params.keys()].some((k) => k.startsWith("attr.") || k === "q");

  return (
    <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`} aria-label="Filtros">
      <button type="button" className={styles.filterToggle} aria-expanded={open} onClick={()=>setOpen(!open)}>
        Filtros
      </button>
      <div className={styles.filterBody}>
      <form
        className={styles.search}
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const value = String(new FormData(e.currentTarget).get("q") ?? "");
          const next = new URLSearchParams(params.toString());
          if (value) next.set("q", value);
          else next.delete("q");
          push(next);
        }}
      >
        <input name="q" defaultValue={q} placeholder="Buscar…" aria-label="Buscar productos" />
      </form>

      <div className={styles.sideHead}>
        <span>
          <Icon name="search" size={14} /> Filtrar
        </span>
        {hasFilters && (
          <Link href={pathname} className={styles.clear}>
            Limpiar filtros
          </Link>
        )}
      </div>

      {facets.map((facet) => (
        <div key={facet.label} className={styles.group}>
          <h3>{facet.label}</h3>
          {facet.values.map((v) => (
            <label key={v.value} className={styles.option}>
              <input type="checkbox" checked={params.getAll(`attr.${facet.label}`).includes(v.value)} onChange={() => toggle(facet.label, v.value)} />
              {v.value}
              <span className={styles.count}>{v.count}</span>
            </label>
          ))}
        </div>
      ))}

      <label className={styles.sort}>
        Ordenar
        <select
          value={sort}
          onChange={(e) => {
            const next = new URLSearchParams(params.toString());
            next.set("sort", e.target.value);
            push(next);
          }}
        >
          {!allowPriceSort && (sort === "price_asc" || sort === "price_desc") && (
            <option value={sort} disabled>Orden por precio no disponible</option>
          )}
          {SORTS.filter((s) => allowPriceSort || (s.value !== "price_asc" && s.value !== "price_desc")).map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      </div>
    </aside>
  );
}
