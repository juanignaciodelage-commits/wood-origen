import Link from "next/link";
import { notFound } from "next/navigation";
import { COLLECTIONS, isCollectionKey } from "@/core/domain/content/collections";
import { getContainer } from "@/core/infrastructure/container";
import { COLLECTION_UI } from "@/features/admin/field-config";
import { Table } from "@/ui/composed/Table";
import { Badge, ButtonLink, Heading, Icon } from "@/ui/primitives";
import styles from "@/features/admin/admin.module.css";

const TONE = { draft: "warning", published: "success", archived: "outline" } as const;
const LABEL = { draft: "Borrador", published: "Publicado", archived: "Archivado" } as const;

export default async function CollectionListPage({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  if (!isCollectionKey(collection) || collection === "company") notFound();
  const rows = await (await getContainer()).contentAdmin.list(collection);
  const ui = COLLECTION_UI[collection];
  return (
    <>
      <div className={styles.pageHead}>
        <Heading as="h1" size="md">
          {COLLECTIONS[collection].label}
        </Heading>
        <ButtonLink href={`/admin/${collection}/new`}>
          <Icon name="plus" size={16} /> Nueva {ui.singular}
        </ButtonLink>
      </div>
      <Table empty={rows.length === 0 ? `Todavía no hay ${COLLECTIONS[collection].label.toLowerCase()}.` : undefined}>
        <Table.Head>
          <Table.Th>Nombre</Table.Th>
          <Table.Th>Slug</Table.Th>
          <Table.Th>Estado</Table.Th>
          <Table.Th>Actualizado</Table.Th>
        </Table.Head>
        <Table.Body>
          {rows.map((r) => (
            <Table.Row key={r.id}>
              <Table.Td>
                <Link href={`/admin/${collection}/${r.id}`}>
                  <strong>{r.title}</strong>
                </Link>
              </Table.Td>
              <Table.Td>{r.slug ?? "—"}</Table.Td>
              <Table.Td>
                <Badge tone={TONE[r.status]}>{LABEL[r.status]}</Badge> {r.hasUnpublishedChanges && <Badge tone="warning">cambios sin publicar</Badge>}
              </Table.Td>
              <Table.Td>{new Date(r.updatedAt).toLocaleString("es-ES")}</Table.Td>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </>
  );
}
