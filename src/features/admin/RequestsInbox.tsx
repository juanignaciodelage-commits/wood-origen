"use client";

import { useState } from "react";
import { REQUEST_STATUSES, REQUEST_STATUS_LABEL, REQUEST_TYPE_LABEL, type RequestRecord, type RequestStatus } from "@/core/domain/requests";
import { Badge, Button, Notice } from "@/ui/primitives";
import { Field } from "@/ui/primitives/Field";
import { api } from "./utils";
import styles from "./admin.module.css";

export function RequestsInbox({ initial }: { initial: RequestRecord[] }) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<RequestStatus | "all">("all");
  const [message, setMessage] = useState("");

  async function patch(id: string, body: { status?: RequestStatus; internalNotes?: string }) {
    const res = await api<RequestRecord>(`/api/v1/admin/requests/${id}`, { method: "PATCH", json: body });
    if (res.ok && res.data) {
      setItems((all) => all.map((r) => (r.id === id ? res.data! : r)));
      setMessage("Guardado");
    } else setMessage(res.error?.message ?? "Error");
  }

  const visible = items.filter((r) => filter === "all" || r.status === filter);

  return (
    <>
      <div className={styles.filters}>
        <Button size="sm" variant={filter === "all" ? "primary" : "secondary"} onClick={() => setFilter("all")}>
          Todas ({items.length})
        </Button>
        {REQUEST_STATUSES.map((s) => (
          <Button key={s} size="sm" variant={filter === s ? "primary" : "secondary"} onClick={() => setFilter(s)}>
            {REQUEST_STATUS_LABEL[s]} ({items.filter((r) => r.status === s).length})
          </Button>
        ))}
      </div>
      {message && <Notice>{message}</Notice>}
      <div className={styles.reqList} style={{ marginTop: "var(--space-3)" }}>
        {visible.length === 0 && <p className={styles.sub}>No hay solicitudes.</p>}
        {visible.map((r) => (
          <article key={r.id} className={styles.req}>
            <div className={styles.reqHead}>
              <strong>{r.reference}</strong>
              <Badge tone="brand">{REQUEST_TYPE_LABEL[r.type]}</Badge>
              <Field>
                <Field.Select value={r.status} onChange={(e) => patch(r.id, { status: e.target.value as RequestStatus })} aria-label="Estado">
                  {REQUEST_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {REQUEST_STATUS_LABEL[s]}
                    </option>
                  ))}
                </Field.Select>
              </Field>
            </div>
            <dl className={styles.kv}>
              <dt>Fecha</dt>
              <dd>{new Date(r.createdAt).toLocaleString("es-ES")}</dd>
              <dt>Contacto</dt>
              <dd>
                {r.contact.name} · <a href={`mailto:${r.contact.email}`}>{r.contact.email}</a> {r.contact.phone && `· ${r.contact.phone}`}
              </dd>
              {(r.context.productName || r.context.serviceName) && (
                <>
                  <dt>Interés</dt>
                  <dd>{[r.context.productName, r.context.variantName, r.context.serviceName].filter(Boolean).join(" · ")}</dd>
                </>
              )}
              {r.quantity && (
                <>
                  <dt>Cantidad</dt>
                  <dd>
                    {r.quantity.value} {r.quantity.unit}
                  </dd>
                </>
              )}
              {r.estimate && (
                <>
                  <dt>Estimación</dt>
                  <dd>
                    {r.estimate.requiresQuote ? "Requiere presupuesto" : r.estimate.summary} <span className={styles.sub}>(orientativa, calculada por el backend con la v{r.estimate.priceVersion} del servicio)</span>
                  </dd>
                </>
              )}
              <dt>Origen</dt>
              <dd>{r.sourcePage || "—"}</dd>
              <dt>Privacidad</dt>
              <dd>
                Aceptada {new Date(r.privacy.acceptedAt).toLocaleDateString("es-ES")} (política {r.privacy.policyVersion})
              </dd>
            </dl>
            {r.message && <div className={styles.pre}>{r.message}</div>}
            <Field>
              <Field.Label>Notas internas</Field.Label>
              <Field.Textarea rows={2} defaultValue={r.internalNotes} onBlur={(e) => e.target.value !== r.internalNotes && patch(r.id, { internalNotes: e.target.value })} />
            </Field>
          </article>
        ))}
      </div>
    </>
  );
}
