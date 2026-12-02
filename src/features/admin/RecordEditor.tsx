"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CollectionKey, ContentRecord } from "@/core/domain/content/collections";
import { Badge, Button, Notice } from "@/ui/primitives";
import { COLLECTION_UI } from "./field-config";
import { FieldList, type EditorContext } from "./FieldList";
import type { MediaItem } from "./MediaPicker";
import { api } from "./utils";
import styles from "./admin.module.css";

type Values = Record<string, unknown>;

const STATUS_TONE = { draft: "warning", published: "success", archived: "outline" } as const;
const STATUS_LABEL = { draft: "Borrador", published: "Publicado", archived: "Archivado" } as const;

export function RecordEditor({
  collection,
  record,
  media: initialMedia,
  relations,
  listHref,
}: {
  collection: CollectionKey;
  record: ContentRecord | null;
  media: MediaItem[];
  relations: Record<string, { id: string; label: string }[]>;
  listHref: string;
}) {
  const ui = COLLECTION_UI[collection];
  const router = useRouter();
  const [current, setCurrent] = useState<ContentRecord | null>(record);
  const [values, setValues] = useState<Values>((record?.draft as Values) ?? ui.blank());
  const [media, setMedia] = useState(initialMedia);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "danger" | "warning"; text: string; list?: string[] } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);

  const ctx: EditorContext = { media, relations, errors, addMedia: (m) => setMedia((all) => [m, ...all.filter((x) => x.id !== m.id)]) };
  const status = current?.status ?? "draft";
  const hasUnpublished = current?.status === "published" && current.publishedRevision !== current.revision;

  function fail(res: Awaited<ReturnType<typeof api>>) {
    const details = res.error?.details;
    const list = Array.isArray(details) ? details.map((d: { path?: string; message: string }) => (d.path ? `${d.path}: ${d.message}` : d.message)) : undefined;
    if (Array.isArray(details)) {
      setErrors(Object.fromEntries(details.filter((d: { path?: string }) => d.path).map((d: { path: string; message: string }) => [d.path, d.message])));
    }
    setMessage({ tone: "danger", text: res.error?.message ?? "Error", list });
  }

  async function save(): Promise<ContentRecord | null> {
    setErrors({});
    const url = `/api/v1/admin/content/${collection}` + (current ? `/${current.id}` : "");
    const res = await api<ContentRecord>(url, { method: current ? "PUT" : "POST", json: current ? { expectedRevision: current.revision, data: values } : { data: values } });
    if (!res.ok || !res.data) {
      fail(res);
      return null;
    }
    setCurrent(res.data);
    setValues(res.data.draft as Values);
    setDirty(false);
    return res.data;
  }

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  }

  const onSave = () =>
    run(async () => {
      const saved = await save();
      if (!saved) return;
      setMessage({ tone: "success", text: "Borrador guardado. La web pública no cambia hasta publicar." });
      if (!current) router.replace(`/admin/${collection === "company" ? "company" : `${collection}/${saved.id}`}`);
    });

  const onPublish = () =>
    run(async () => {
      const saved = await save();
      if (!saved) return;
      const res = await api<{ record: ContentRecord }>(`/api/v1/admin/content/${collection}/${saved.id}/publish`, { method: "POST", json: { expectedRevision: saved.revision } });
      if (!res.ok || !res.data) return fail(res);
      setCurrent(res.data.record);
      setMessage({ tone: "success", text: `Publicado (versión ${res.data.record.publishedVersion}). La web se actualiza ahora.` });
      if (!current) router.replace(`/admin/${collection === "company" ? "company" : `${collection}/${saved.id}`}`);
    });

  const action = (name: "unpublish" | "archive" | "restore", text: string) =>
    run(async () => {
      if (!current) return;
      const res = await api<{ record: ContentRecord }>(`/api/v1/admin/content/${collection}/${current.id}/${name}`, { method: "POST" });
      if (!res.ok || !res.data) return fail(res);
      setCurrent(res.data.record);
      setMessage({ tone: "success", text });
      if (name === "archive") router.push(listHref);
    });

  const onValidate = () =>
    run(async () => {
      if (!current) return setMessage({ tone: "warning", text: "Guarda el borrador antes de validar." });
      const res = await api<{ issues: string[] }>(`/api/v1/admin/content/${collection}/${current.id}/validate`, { method: "POST" });
      if (!res.ok || !res.data) return fail(res);
      setMessage(res.data.issues.length ? { tone: "warning", text: "Hay problemas para publicar:", list: res.data.issues } : { tone: "success", text: "Todo correcto: se puede publicar." });
    });

  return (
    <div className={styles.editor}>
      <div className={styles.toolbar}>
        <div className={styles.meta}>
          <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
          {hasUnpublished && <Badge tone="warning">Cambios sin publicar</Badge>}
          {current && <span className={styles.sub}>rev {current.revision} · v{current.publishedVersion}</span>}
          {dirty && <span className={styles.sub}>• sin guardar</span>}
        </div>
        {status === "archived" ? (
          <Button variant="secondary" disabled={busy} onClick={() => action("restore", "Restaurado como borrador.")}>Restaurar</Button>
        ) : (
          <>
            <Button variant="ghost" disabled={busy} onClick={onValidate}>Validar</Button>
            <Button variant="secondary" disabled={busy} onClick={onSave}>Guardar borrador</Button>
            <Button disabled={busy} onClick={onPublish}>{status === "published" ? "Publicar cambios" : "Publicar"}</Button>
            {status === "published" && collection !== "company" && (
              <Button variant="ghost" disabled={busy} onClick={() => action("unpublish", "Contenido retirado de la web.")}>Retirar</Button>
            )}
            {current && collection !== "company" && (
              <Button variant="ghost" disabled={busy} onClick={() => confirm("¿Archivar este contenido?") && action("archive", "Archivado.")}>Archivar</Button>
            )}
          </>
        )}
      </div>

      {message && (
        <Notice tone={message.tone}>
          {message.text}
          {message.list && (
            <ul className={styles.issues}>
              {message.list.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          )}
        </Notice>
      )}

      <div className={styles.panel}>
        <FieldList
          fields={ui.fields}
          scope={values}
          onScope={(next) => {
            setValues(next);
            setDirty(true);
          }}
          ctx={ctx}
        />
      </div>
    </div>
  );
}
