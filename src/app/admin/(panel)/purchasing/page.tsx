import type { Metadata } from "next";
import { getContainer } from "@/core/infrastructure/container";
import { PurchasingHome } from "@/features/admin/purchasing/PurchasingHome";
import { Heading } from "@/ui/primitives";
import styles from "@/features/admin/admin.module.css";

export const metadata: Metadata = { title: "Compras · Proveedores" };
export const dynamic = "force-dynamic";

export default async function PurchasingPage() {
  const { purchasing, contentAdmin } = await getContainer();
  const [suppliers, materials, options] = await Promise.all([purchasing.listSuppliers(), purchasing.listMaterials(), contentAdmin.relationOptions()]);
  return (
    <>
      <div className={styles.pageHead}>
        <Heading as="h1" size="md">
          Compras · Proveedores
        </Heading>
        <span className={styles.sub}>Catálogos de proveedores en un único formato: precios, historial, comparación y selección para presupuestos.</span>
      </div>
      <PurchasingHome initialSuppliers={suppliers} initialMaterials={materials} webCategories={options.categories ?? []} />
    </>
  );
}
