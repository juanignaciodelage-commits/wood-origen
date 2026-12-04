import type { Metadata } from "next";
import { getContainer } from "@/core/infrastructure/container";
import { MaterialsManager } from "@/features/admin/purchasing/MaterialsManager";
import { Heading } from "@/ui/primitives";
import styles from "@/features/admin/admin.module.css";

export const metadata: Metadata = { title: "Compras · Materiales" };
export const dynamic = "force-dynamic";

export default async function MaterialsPage() {
  const { purchasing, contentAdmin } = await getContainer();
  const webCategories = (await contentAdmin.relationOptions()).categories ?? [];
  return (
    <>
      <div className={styles.pageHead}>
        <Heading as="h1" size="md">
          Compras · Materiales canónicos
        </Heading>
        <span className={styles.sub}>Agrupa las referencias equivalentes de distintos proveedores bajo un mismo material de Wood Origen.</span>
      </div>
      <MaterialsManager initial={await purchasing.listMaterials()} webCategories={webCategories} />
    </>
  );
}
