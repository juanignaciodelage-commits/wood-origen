"use client";

import { useRef, useState } from "react";
import { Badge, Button, Icon, Notice } from "@/ui/primitives";
import { Field } from "@/ui/primitives/Field";
import type { MediaItem } from "./MediaPicker";
import { api } from "./utils";
import styles from "./admin.module.css";

interface Asset extends MediaItem {
  originalName: string;
  size: number;
  createdAt: string;
}

export function MediaLibrary({ initial }: { initial: Asset[] }) {
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setMessage(null);
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      form.append("alt", file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      const res = await api<Asset>("/api/v1/admin/media", { method: "POST", body: form });
      if (res.ok && res.data) setItems((all) => [res.data!, ...all]);
      else setMessage({ tone: "danger", text: `${file.name}: ${res.error?.message ?? "error"}` });
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  async function saveAlt(id: string, alt: string) {
    const res = await api(`/api/v1/admin/media/${id}`, { method: "PATCH", json: { alt } });
    setMessage(res.ok ? { tone: "success", text: "Texto alternativo guardado" } : { tone: "danger", text: res.error?.message ?? "Error" });
  }

  async function remove(id: string) {
    if (!confirm("¿Eliminar esta imagen?")) return;
    const res = await api(`/api/v1/admin/media/${id}`, { method: "DELETE" });
    if (res.ok) setItems((all) => all.filter((m) => m.id !== id));
    else setMessage({ tone: "danger", text: res.error?.message ?? "Error" });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <div
        className={styles.drop}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          upload(e.dataTransfer.files);
        }}
      >
        <Icon name="upload" size={28} />
        <p>Arrastra imágenes aquí o</p>
        <Button disabled={busy} onClick={() => input.current?.click()}>
          {busy ? "Subiendo…" : "Seleccionar archivos"}
        </Button>
        <p className={styles.sub}>JPG, PNG, WebP o AVIF · máx. 5 MB · la web las usa a través del contenido que las referencia</p>
        <input ref={input} type="file" multiple hidden accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => upload(e.target.files)} />
      </div>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <div className={styles.grid} style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
        {items.map((m) => (
          <div key={m.id} className={styles.mediaCard}>
            <img src={m.url} alt={m.alt} />
            <div className={styles.mediaBody}>
              <Badge>{(m.size / 1024).toFixed(0)} KB</Badge>
              <Field>
                <Field.Label>Texto alternativo</Field.Label>
                <Field.Input defaultValue={m.alt} onBlur={(e) => e.target.value !== m.alt && saveAlt(m.id, e.target.value)} />
              </Field>
              <span className={styles.sub} style={{ wordBreak: "break-all" }}>{m.originalName}</span>
              <Button size="sm" variant="ghost" onClick={() => remove(m.id)}>
                <Icon name="trash" size={14} /> Eliminar
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
