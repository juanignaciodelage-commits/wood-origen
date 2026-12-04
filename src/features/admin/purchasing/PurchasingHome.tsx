"use client";

import { useCallback, useState } from "react";
import type { MaterialRow, SupplierRow } from "@/core/application/purchasing/purchasing-admin-service";
import { Badge, Button, Notice } from "@/ui/primitives";
import { api } from "../utils";
import { CatalogBrowser } from "./CatalogBrowser";
import { fmtDate } from "./format";
import { MasterImportPanel } from "./MasterImportPanel";
import type { MaterialOption } from "./ProductDrawer";
import { SuppliersPanel } from "./SuppliersPanel";
import styles from "./purchasing.module.css";

/** Compras > Proveedores: catálogo general (nivel 1), proveedores y sincronización, e importación del Excel maestro. */
export function PurchasingHome({ initialSuppliers, initialMaterials, webCategories }: { initialSuppliers: SupplierRow[]; initialMaterials: MaterialRow[]; webCategories: { id: string; label: string }[] }) {
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [materials, setMaterials] = useState<MaterialOption[]>(initialMaterials);
  const [tab, setTab] = useState<"catalog" | "suppliers" | "master">("catalog");
  const [version, setVersion] = useState(0);

  const reload = useCallback(async (includeArchived = false) => {
    const [s, m] = await Promise.all([api<SupplierRow[]>(`/api/v1/admin/purchasing/suppliers${includeArchived ? "?includeArchived=1" : ""}`), api<MaterialRow[]>("/api/v1/admin/purchasing/materials")]);
    if (s.ok && s.data) setSuppliers(s.data);
    if (m.ok && m.data) setMaterials(m.data);
    setVersion((v) => v + 1);
  }, []);

  const total = suppliers.reduce((n, s) => n + s.productCount, 0);
  const lastSync = suppliers.map((s) => s.lastSyncAt).filter(Boolean).sort().at(-1) ?? null;

  return (
    <>
      <div className={styles.levels} aria-label="Los tres niveles">
        <div><strong>1 · Catálogo de proveedores</strong><span>Lo que publican los proveedores (esta pantalla). Nunca se publica.</span></div>
        <div><strong>2 · Materiales propios</strong><span>Los que Wood Origen aprueba para presupuestar (Compras › Materiales).</span></div>
        <div><strong>3 · Productos web</strong><span>Borradores creados desde un material aprobado o enviados desde el catálogo; se publican por el flujo normal.</span></div>
      </div>
      <div className={styles.tabs}>
        <Button variant={tab === "catalog" ? "primary" : "secondary"} onClick={() => setTab("catalog")}>
          Catálogo ({total})
        </Button>
        <Button variant={tab === "suppliers" ? "primary" : "secondary"} onClick={() => setTab("suppliers")}>
          Proveedores y sincronización ({suppliers.filter((s) => s.status !== "archived").length})
        </Button>
        <Button variant={tab === "master" ? "primary" : "secondary"} onClick={() => setTab("master")}>
          Excel maestro
        </Button>
        <span className={styles.muted} style={{ alignSelf: "center" }}>
          Última sincronización: {fmtDate(lastSync)}
        </span>
      </div>
      {total === 0 && tab === "catalog" && (
        <Notice tone="warning">
          Aún no hay productos. Ve a <strong>Proveedores y sincronización</strong> y pulsa <strong>Descubrir catálogo</strong> o <strong>Actualizar catálogo</strong>, o importa el <strong>Excel maestro</strong>.
        </Notice>
      )}
      {tab === "suppliers" && <SuppliersPanel initial={suppliers} onChanged={reload} />}
      {tab === "master" && <MasterImportPanel onApplied={() => void reload()} />}
      {tab === "catalog" && <CatalogBrowser key={version} materials={materials} webCategories={webCategories} onMaterialsChanged={() => void reload()} />}
      <p className={styles.muted} style={{ marginTop: "var(--space-4)" }}>
        <Badge tone="outline">Privado</Badge> Esta sección es interna: precios, costes y fotos de proveedores nunca se muestran en la web pública.
      </p>
    </>
  );
}
