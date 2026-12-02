import { notFound } from "next/navigation";
import { isCollectionKey } from "@/core/domain/content/collections";
import { COLLECTION_UI } from "@/features/admin/field-config";
import { RecordEditor } from "@/features/admin/RecordEditor";
import { loadEditorData } from "@/features/admin/server";
import { Heading } from "@/ui/primitives";
import styles from "@/features/admin/admin.module.css";

export default async function NewRecordPage({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  if (!isCollectionKey(collection) || collection === "company") notFound();
  const { media, relations } = await loadEditorData();
  return (
    <>
      <div className={styles.pageHead}>
        <Heading as="h1" size="md">
          Nueva {COLLECTION_UI[collection].singular}
        </Heading>
      </div>
      <RecordEditor collection={collection} record={null} media={media} relations={relations} listHref={`/admin/${collection}`} />
    </>
  );
}
