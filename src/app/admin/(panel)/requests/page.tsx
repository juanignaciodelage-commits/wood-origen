import { getContainer } from "@/core/infrastructure/container";
import { RequestsInbox } from "@/features/admin/RequestsInbox";
import { Heading } from "@/ui/primitives";
import styles from "@/features/admin/admin.module.css";

export default async function RequestsPage() {
  const requests = await (await getContainer()).requestsAdmin.list();
  return (
    <>
      <div className={styles.pageHead}>
        <Heading as="h1" size="md">
          Solicitudes
        </Heading>
        <span className={styles.sub}>Llegan desde los formularios de la web a través del backend.</span>
      </div>
      <RequestsInbox initial={requests} />
    </>
  );
}
