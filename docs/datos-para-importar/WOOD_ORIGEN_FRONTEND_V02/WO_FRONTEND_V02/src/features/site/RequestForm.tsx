"use client";

import { useState, type FormEvent } from "react";
import { Button, Notice, Stack } from "@/ui/primitives";
import { Checkbox, Field, Honeypot } from "@/ui/primitives/Field";
import styles from "./forms.module.css";

type RequestType = "quote" | "sample" | "contact";

const ENDPOINT: Record<RequestType, string> = {
  quote: "/api/v1/public/quote-requests",
  sample: "/api/v1/public/sample-requests",
  contact: "/api/v1/public/contact-requests",
};

export interface RequestFormProps {
  type: RequestType;
  productId?: string | null;
  variantId?: string | null;
  serviceId?: string | null;
  quantity?: { value: number; unit: "m2" | "ml" | "unit" | "m3" } | null;
  submitLabel?: string;
  messagePlaceholder?: string;
  messagePrefix?: string;
  showPhone?: boolean;
}

/**
 * Formulario público genérico. Solo envía datos de contacto, IDs y cantidades:
 * nunca precios ni totales (los resuelve el backend).
 */
export function RequestForm({ type, productId, variantId, serviceId, quantity, submitLabel = "Enviar solicitud", messagePlaceholder, messagePrefix, showPhone = true }: RequestFormProps) {
  const [key, setKey] = useState(() => crypto.randomUUID());
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    setFieldErrors({});
    try {
      const res = await fetch(ENDPOINT[type], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          contact: { name: form.get("name"), email: form.get("email"), phone: form.get("phone") ?? "" },
          message: [messagePrefix, String(form.get("message") ?? "")].filter(Boolean).join("\n\n"),
          productId: productId ?? null,
          variantId: variantId ?? null,
          serviceId: serviceId ?? null,
          quantity: quantity ?? null,
          sourcePage: window.location.pathname,
          privacyAccepted: form.get("privacy") === "on" ? true : false,
          idempotencyKey: key,
          website: form.get("website") ?? "",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        const details = json.error?.details as { path: string; message: string }[] | undefined;
        if (Array.isArray(details)) {
          setFieldErrors(Object.fromEntries(details.map((d) => [d.path.split(".").pop() ?? "", d.message])));
        }
        setError(json.error?.message ?? "No se pudo enviar la solicitud");
        setStatus("error");
        return;
      }
      setReference(json.data.reference);
      setStatus("done");
      setKey(crypto.randomUUID());
    } catch {
      setError("Error de conexión. Inténtalo de nuevo.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <Notice tone="success">
        <strong>¡Solicitud recibida!</strong> Tu referencia es <strong>{reference}</strong>. Te responderemos lo antes posible. Esto no constituye un pedido ni una oferta contractual.
      </Notice>
    );
  }

  return (
    <form onSubmit={onSubmit} className={styles.form} noValidate>
      <Stack gap={3}>
        <Field error={fieldErrors.name}>
          <Field.Label required>Nombre</Field.Label>
          <Field.Input name="name" autoComplete="name" required />
        </Field>
        <div className={styles.two}>
          <Field error={fieldErrors.email}>
            <Field.Label required>Email</Field.Label>
            <Field.Input name="email" type="email" autoComplete="email" required />
          </Field>
          {showPhone && (
            <Field>
              <Field.Label>Teléfono</Field.Label>
              <Field.Input name="phone" type="tel" autoComplete="tel" />
            </Field>
          )}
        </div>
        <Field error={fieldErrors.message}>
          <Field.Label required={type === "contact"}>Mensaje</Field.Label>
          <Field.Textarea name="message" placeholder={messagePlaceholder ?? "Cuéntanos qué necesitas (medidas, ubicación, plazos…)"} />
        </Field>
        <Honeypot />
        <Checkbox
          name="privacy"
          required
          label={
            <>
              He leído y acepto la <a href="/p/politica-de-privacidad" target="_blank">política de privacidad</a>
            </>
          }
        />
        {fieldErrors.privacyAccepted && <Notice tone="danger">{fieldErrors.privacyAccepted}</Notice>}
        {status === "error" && <Notice tone="danger">{error}</Notice>}
        <Button type="submit" disabled={status === "sending"} block>
          {status === "sending" ? "Enviando…" : submitLabel}
        </Button>
      </Stack>
    </form>
  );
}
