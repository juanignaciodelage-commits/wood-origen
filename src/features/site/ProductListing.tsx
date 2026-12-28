"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductListResult } from "@/core/application/public/dto";
import { ProductCard } from "./cards";
import { ProductFilters } from "./ProductFilters";
import styles from "./listing.module.css";

function pageHref(basePath: string, search: Record<string, string | string[] | undefined>, page: number) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(search)) {
    if (k === "page" || v === undefined) continue;
    (Array.isArray(v) ? v : [v]).forEach((x) => sp.append(k, x));
  }
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Listado con filtros reales (derivados de atributos publicados), orden y paginación. */
export function ProductListing({
  result,
  basePath,
  search,
  q,
  showProducts = true,
  allowPriceSort = true,
  allowViewSwitch = false,
}: {
  result: ProductListResult;
  basePath: string;
  search: Record<string, string | string[] | undefined>;
  q: string;
  showProducts?: boolean;
  allowPriceSort?: boolean;
  allowViewSwitch?: boolean;
}) {
  const [view, setView] = useState<"grid"|"list">("grid");
  const { items, meta, facets, sort } = result;
  const currentUrl = pageHref(basePath, search, meta.page);
  return (
    <div className={styles.layout}>
      <ProductFilters facets={facets} sort={sort} q={q} allowPriceSort={allowPriceSort} />
      <div className={styles.content}>
        <div className={styles.toolbar}>
          <p className={styles.results}>
            {meta.total} {meta.total === 1 ? "resultado" : "resultados"}
          </p>
          {allowViewSwitch && (
            <div className={styles.viewSwitch} aria-label="Cambiar vista">
              <button type="button" aria-pressed={view==="grid"} onClick={()=>setView("grid")}>Cuadrícula</button>
              <button type="button" aria-pressed={view==="list"} onClick={()=>setView("list")}>Lista</button>
            </div>
          )}
        </div>
        {items.length === 0 ? (
          <div className={styles.empty}>No hay productos con estos filtros.</div>
        ) : showProducts ? (
          <div className={view==="list" ? `${styles.productGrid} ${styles.productGridList}` : styles.productGrid}>
            {items.map((p) => (
              <ProductCard key={p.id} product={p} returnTo={currentUrl} />
            ))}
          </div>
        ) : null}
        {meta.totalPages > 1 && (
          <nav className={styles.pager} aria-label="Paginación">
            {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((n) =>
              n === meta.page ? (
                <span key={n} aria-current="page">
                  {n}
                </span>
              ) : (
                <Link key={n} href={pageHref(basePath, search, n)}>
                  {n}
                </Link>
              ),
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
