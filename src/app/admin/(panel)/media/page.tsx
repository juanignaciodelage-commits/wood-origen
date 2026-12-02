import { getContainer } from "@/core/infrastructure/container";
import { MediaLibrary } from "@/features/admin/MediaLibrary";
import { Heading } from "@/ui/primitives";
import styles from "@/features/admin/admin.module.css";

export default async function MediaPage() {
  const assets = await (await getContainer()).mediaAdmin.list();
  return (
    <>
      <div className={styles.pageHead}>
        <Heading as="h1" size="md">
          Imágenes
        </Heading>
      </div>
      <MediaLibrary initial={assets.map((m) => ({ ...m, url: `/media/${m.id}` }))} />
    </>
  );
}
