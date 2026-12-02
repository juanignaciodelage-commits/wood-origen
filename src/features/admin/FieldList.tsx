"use client";

import { useState } from "react";
import { PRICE_KINDS, PRICE_KIND_LABEL, PRICE_UNITS, PRICE_UNIT_LABEL, type Price } from "@/core/domain/shared/price";
import { Button, Icon } from "@/ui/primitives";
import { Checkbox, Field } from "@/ui/primitives/Field";
import { CONTRACT_OPTIONS, type FieldDef } from "./field-config";
import { MediaPicker, type MediaItem } from "./MediaPicker";
import { getPath, setPath, slugify } from "./utils";
import styles from "./admin.module.css";

export interface EditorContext {
  media: MediaItem[];
  relations: Record<string, { id: string; label: string }[]>;
  errors: Record<string, string>;
  addMedia: (m: MediaItem) => void;
}

interface ListProps {
  fields: FieldDef[];
  scope: Record<string, unknown>;
  onScope: (next: Record<string, unknown>) => void;
  ctx: EditorContext;
  basePath?: string;
}

/** Renderiza una lista de campos declarativos sobre un objeto (puede ser la raíz o un ítem de lista). */
export function FieldList({ fields, scope, onScope, ctx, basePath = "" }: ListProps) {
  return (
    <div className={styles.fields}>
      {fields.map((def, i) => {
        if (def.type === "section") return <h3 key={i} className={styles.section}>{def.label}</h3>;
        const path = basePath ? `${basePath}.${def.name}` : def.name;
        return (
          <FieldControl
            key={def.name + i}
            def={def}
            value={getPath(scope, def.name)}
            onChange={(v) => onScope(setPath(scope, def.name, v))}
            ctx={ctx}
            path={path}
            scope={scope}
          />
        );
      })}
    </div>
  );
}

function FieldControl({ def, value, onChange, ctx, path, scope }: { def: Exclude<FieldDef, { type: "section" }>; value: unknown; onChange: (v: unknown) => void; ctx: EditorContext; path: string; scope: Record<string, unknown> }) {
  const error = ctx.errors[path];
  switch (def.type) {
    case "text":
    case "decimal":
      return (
        <Field error={error}>
          <Field.Label required={def.required}>{def.label}</Field.Label>
          <Field.Input
            value={(value as string | null) ?? ""}
            inputMode={def.type === "decimal" ? "decimal" : undefined}
            onChange={(e) => onChange(def.type === "decimal" ? e.target.value.trim() || null : e.target.value)}
          />
          {def.hint && <Field.Hint>{def.hint}</Field.Hint>}
        </Field>
      );
    case "textarea":
      return (
        <Field error={error}>
          <Field.Label>{def.label}</Field.Label>
          <Field.Textarea rows={def.rows ?? 3} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
          {def.hint && <Field.Hint>{def.hint}</Field.Hint>}
        </Field>
      );
    case "number":
      return (
        <Field error={error}>
          <Field.Label>{def.label}</Field.Label>
          <Field.Input type="number" step="any" value={value === undefined || value === null ? "" : String(value)} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
        </Field>
      );
    case "slug":
      return (
        <Field error={error}>
          <Field.Label required>{def.label}</Field.Label>
          <div style={{ display: "flex", gap: "var(--space-2)" }}>
            <Field.Input value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
            <Button size="sm" variant="secondary" onClick={() => onChange(slugify(String(getPath(scope, def.from) ?? "")))}>
              Generar
            </Button>
          </div>
          <Field.Hint>Cambiar el slug de contenido ya publicado mantiene una redirección desde el anterior.</Field.Hint>
        </Field>
      );
    case "select":
      return (
        <Field error={error}>
          <Field.Label>{def.label}</Field.Label>
          <Field.Select value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
            {def.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Field.Select>
        </Field>
      );
    case "boolean":
      return <Checkbox label={def.label} checked={!!value} onChange={(e) => onChange(e.target.checked)} />;
    case "media":
      return (
        <div>
          <span className={styles.sub}>{def.label}</span>
          <MediaPicker value={(value as string | null) ?? null} onChange={onChange} media={ctx.media} onUploaded={ctx.addMedia} />
        </div>
      );
    case "mediaList": {
      const ids = (value as string[]) ?? [];
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <span className={styles.sub}>{def.label}</span>
          {ids.map((id, i) => (
            <div key={id + i} className={styles.picker}>
              <MediaPicker value={id} onChange={(n) => onChange(n ? ids.map((x, j) => (j === i ? n : x)) : ids.filter((_, j) => j !== i))} media={ctx.media} onUploaded={ctx.addMedia} />
              <Button size="sm" variant="ghost" onClick={() => onChange(ids.filter((_, j) => j !== i))}>
                <Icon name="trash" size={16} />
              </Button>
            </div>
          ))}
          <div>
            <MediaPicker value={null} onChange={(n) => n && onChange([...ids, n])} media={ctx.media} onUploaded={ctx.addMedia} multiple />
          </div>
        </div>
      );
    }
    case "stringList":
      return <StringList def={def} value={(value as string[]) ?? []} onChange={onChange} />;
    case "relation":
      return (
        <Field error={error}>
          <Field.Label required>{def.label}</Field.Label>
          <Field.Select value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
            <option value="">— Selecciona —</option>
            {(ctx.relations[def.collection] ?? []).map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </Field.Select>
        </Field>
      );
    case "relations": {
      const ids = (value as string[]) ?? [];
      const options = ctx.relations[def.collection] ?? [];
      return (
        <div>
          <span className={styles.sub}>{def.label}</span>
          <div className={styles.checks}>
            {options.length === 0 && <span className={styles.sub}>No hay elementos.</span>}
            {options.map((o) => (
              <Checkbox key={o.id} label={o.label} checked={ids.includes(o.id)} onChange={(e) => onChange(e.target.checked ? [...ids, o.id] : ids.filter((x) => x !== o.id))} />
            ))}
          </div>
        </div>
      );
    }
    case "contractModes": {
      const modes = (value as string[]) ?? [];
      return (
        <div>
          <span className={styles.sub}>{def.label}</span>
          <div className={styles.checks}>
            {CONTRACT_OPTIONS.map((o) => (
              <Checkbox key={o.value} label={o.label} checked={modes.includes(o.value)} onChange={(e) => onChange(e.target.checked ? [...modes, o.value] : modes.filter((x) => x !== o.value))} />
            ))}
          </div>
        </div>
      );
    }
    case "price":
      return <PriceField label={def.label} value={value as Price} onChange={onChange} errors={ctx.errors} path={path} />;
    case "objectList": {
      const items = (value as Record<string, unknown>[]) ?? [];
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          <span className={styles.sub}>{def.label}</span>
          {items.map((item, i) => (
            <div key={i} className={styles.item}>
              <div className={styles.itemHead}>
                <span>
                  {def.itemLabel} {i + 1}
                </span>
                <span style={{ display: "flex", gap: 4 }}>
                  <Button size="sm" variant="ghost" disabled={i === 0} onClick={() => onChange(swap(items, i, i - 1))}>↑</Button>
                  <Button size="sm" variant="ghost" disabled={i === items.length - 1} onClick={() => onChange(swap(items, i, i + 1))}>↓</Button>
                  <Button size="sm" variant="ghost" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Eliminar">
                    <Icon name="trash" size={16} />
                  </Button>
                </span>
              </div>
              <FieldList fields={def.fields} scope={item} onScope={(n) => onChange(items.map((x, j) => (j === i ? n : x)))} ctx={ctx} basePath={`${path}.${i}`} />
            </div>
          ))}
          <div>
            <Button size="sm" variant="secondary" onClick={() => onChange([...items, def.blank()])}>
              <Icon name="plus" size={16} /> Añadir {def.itemLabel}
            </Button>
          </div>
        </div>
      );
    }
  }
}

function swap<T>(arr: T[], a: number, b: number): T[] {
  const next = [...arr];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

function StringList({ def, value, onChange }: { def: Extract<FieldDef, { type: "stringList" }>; value: string[]; onChange: (v: unknown) => void }) {
  const [text, setText] = useState(value.join("\n"));
  return (
    <Field>
      <Field.Label>{def.label}</Field.Label>
      <Field.Textarea
        rows={Math.max(3, value.length + 1)}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value.split("\n").map((l) => l.trim()).filter(Boolean));
        }}
      />
      {def.hint && <Field.Hint>{def.hint}</Field.Hint>}
    </Field>
  );
}

function PriceField({ label, value, onChange, errors, path }: { label: string; value: Price; onChange: (v: unknown) => void; errors: Record<string, string>; path: string }) {
  const price = value;
  const set = (patch: Partial<Price>) => {
    const next = { ...price, ...patch };
    if (next.kind === "on_request") Object.assign(next, { amount: null, maximumAmount: null });
    if (next.kind !== "range") next.maximumAmount = null;
    onChange(next);
  };
  const num = (v: string) => v.trim() || null;
  return (
    <div className={styles.item}>
      <div className={styles.itemHead}>{label}</div>
      <div className={styles.priceGrid}>
        <Field>
          <Field.Label>Tipo</Field.Label>
          <Field.Select value={price.kind} onChange={(e) => set({ kind: e.target.value as Price["kind"] })}>
            {PRICE_KINDS.map((k) => (
              <option key={k} value={k}>{PRICE_KIND_LABEL[k]}</option>
            ))}
          </Field.Select>
        </Field>
        {price.kind !== "on_request" && (
          <Field error={errors[`${path}.amount`]}>
            <Field.Label>{price.kind === "range" ? "Mínimo (€)" : "Importe (€)"}</Field.Label>
            <Field.Input inputMode="decimal" value={price.amount ?? ""} onChange={(e) => set({ amount: num(e.target.value) })} />
          </Field>
        )}
        {price.kind === "range" && (
          <Field error={errors[`${path}.maximumAmount`]}>
            <Field.Label>Máximo (€)</Field.Label>
            <Field.Input inputMode="decimal" value={price.maximumAmount ?? ""} onChange={(e) => set({ maximumAmount: num(e.target.value) })} />
          </Field>
        )}
        <Field>
          <Field.Label>Unidad</Field.Label>
          <Field.Select value={price.unit} onChange={(e) => set({ unit: e.target.value as Price["unit"] })}>
            {PRICE_UNITS.map((u) => (
              <option key={u} value={u}>{PRICE_UNIT_LABEL[u]}</option>
            ))}
          </Field.Select>
        </Field>
        <Field>
          <Field.Label>Impuestos</Field.Label>
          <Field.Select value={price.taxIncluded === null ? "" : String(price.taxIncluded)} onChange={(e) => set({ taxIncluded: e.target.value === "" ? null : e.target.value === "true" })}>
            <option value="">Sin especificar</option>
            <option value="true">IVA incluido</option>
            <option value="false">IVA no incluido</option>
          </Field.Select>
        </Field>
        <Field>
          <Field.Label>Tipo IVA (%)</Field.Label>
          <Field.Input inputMode="decimal" value={price.taxRate ?? ""} onChange={(e) => set({ taxRate: num(e.target.value) })} />
        </Field>
      </div>
      <Field>
        <Field.Label>Condiciones</Field.Label>
        <Field.Input value={price.conditions} onChange={(e) => set({ conditions: e.target.value })} />
      </Field>
      <Checkbox label="Precio orientativo" checked={price.indicative} onChange={(e) => set({ indicative: e.target.checked })} />
    </div>
  );
}
