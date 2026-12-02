import { COMPANY_ID } from "@/core/domain/content/collections";
import { getContainer } from "@/core/infrastructure/container";
import { RecordEditor } from "@/features/admin/RecordEditor";
import { loadEditorData } from "@/features/admin/server";
import { Heading, Notice } from "@/ui/primitives";
import styles from "@/features/admin/admin.module.css";

export default async function CompanyPage() {
  const container = await getContainer();
  const record = await container.contentAdmin.get("company", COMPANY_ID).catch(() => null);
  const { media, relations } = await loadEditorData();
  return (
    <>
      <div className={styles.pageHead}>
        <Heading as="h1" size="md">
          Empresa y portada
        </Heading>
      </div>
      {!record && <Notice tone="warning">Aún no hay perfil de empresa. Rellena los datos y publica para activar la web.</Notice>}
      <RecordEditor collection="company" record={record} media={media} relations={relations} listHref="/admin" />
    </>
  );
}
