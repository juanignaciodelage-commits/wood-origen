import { notFound } from "next/navigation";
import { COLLECTIONS, isCollectionKey } from "@/core/domain/content/collections";
import { isAppError } from "@/core/domain/shared/errors";
import { getContainer } from "@/core/infrastructure/container";
import { RecordEditor } from "@/features/admin/RecordEditor";
import { loadEditorData } from "@/features/admin/server";
import { Heading } from "@/ui/primitives";
import styles from "@/features/admin/admin.module.css";

export default async function EditRecordPage({ params }: { params: Promise<{ collection: string; id: string }> }) {
  const { collection, id } = await params;
  if (!isCollectionKey(collection) || collection === "company") notFound();
  const record = await (await getContainer()).contentAdmin.get(collection, id).catch((e) => {
    if (isAppError(e) && e.code === "not_found") notFound();
    throw e;
  });
  const { media, relations } = await loadEditorData();
  return (
    <>
      <div className={styles.pageHead}>
        <Heading as="h1" size="md">
          {COLLECTIONS[collection].titleOf(record.draft)}
        </Heading>
      </div>
      <RecordEditor key={`${record.id}-${record.revision}`} collection={collection} record={record} media={media} relations={relations} listHref={`/admin/${collection}`} />
    </>
  );
}
