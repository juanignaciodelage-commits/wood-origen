"use client";

import { useRef, useState } from "react";
import { Button, Icon } from "@/ui/primitives";
import { api } from "./utils";
import styles from "./admin.module.css";

export interface MediaItem {
  id: string;
  url: string;
  alt: string;
}

/** Selector de imagen de la biblioteca, con subida directa. */
export function MediaPicker({
  value,
  onChange,
  media,
  onUploaded,
  multiple,
}: {
  value: string | null;
  onChange: (id: string | null) => void;
  media: MediaItem[];
  onUploaded: (m: MediaItem) => void;
  multiple?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const current = media.find((m) => m.id === value);

  async function upload(file: File) {
    setBusy(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    const res = await api<MediaItem>("/api/v1/admin/media", { method: "POST", body: form });
    setBusy(false);
    if (!res.ok || !res.data) return setError(res.error?.message ?? "Error al subir");
    onUploaded(res.data);
    onChange(res.data.id);
    if (!multiple) setOpen(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <div className={styles.picker}>
        <div className={styles.thumb}>{current ? <img src={current.url} alt="" width={72} height={54} style={{ objectFit: "cover" }} /> : <Icon name="image" />}</div>
        <Button size="sm" variant="secondary" onClick={() => setOpen((o) => !o)}>
          {open ? "Cerrar" : value ? "Cambiar" : "Elegir imagen"}
        </Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => input.current?.click()}>
          <Icon name="upload" size={16} /> {busy ? "Subiendo…" : "Subir nueva"}
        </Button>
        {value && !multiple && (
          <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
            Quitar
          </Button>
        )}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      </div>
      {error && <span style={{ color: "var(--color-danger)", fontSize: "var(--font-size-xs)" }}>{error}</span>}
      {open && (
        <div className={styles.pickerPanel}>
          {media.length === 0 ? (
            <p className={styles.sub}>Aún no hay imágenes. Sube la primera.</p>
          ) : (
            <div className={styles.grid}>
              {media.map((m) => (
                <button key={m.id} type="button" className={styles.tile} aria-pressed={m.id === value} onClick={() => { onChange(m.id); if (!multiple) setOpen(false); }}>
                  <img src={m.url} alt={m.alt} />
                  <div className={styles.tileCap}>{m.alt || m.id}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
