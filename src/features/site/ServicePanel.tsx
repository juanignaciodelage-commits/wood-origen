"use client";

import { useEffect, useState } from "react";
import type { PublicService } from "@/core/application/public/dto";
import type { EstimateResult } from "@/core/domain/requests";
import { Button, Heading, Notice } from "@/ui/primitives";
import { Field } from "@/ui/primitives/Field";
import { PriceTag } from "./PriceTag";
import { RequestForm } from "./RequestForm";
import styles from "./forms.module.css";

/** Panel del servicio: precio público, estimación calculada en el backend y solicitud. */
export function ServicePanel({ service, whatsapp }: { service: PublicService; whatsapp?: string }) {
  const est = service.estimator;
  const [quantity, setQuantity] = useState<number>(est ? Math.max(est.minQuantity, 25) : 0);
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!est) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/v1/public/configurations/estimate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ serviceId: service.id, quantity }),
          signal: controller.signal,
        });
        const json = await res.json();
        if (!res.ok) {
          setResult(null);
          setError(json.error?.message ?? "No se pudo calcular");
        } else {
          setResult(json.data);
          setError("");
        }
      } catch {
        /* petición cancelada */
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [quantity, service.id, est]);

  return (
    <div className={styles.panel}>
      <div className={styles.priceBox}>
        <PriceTag price={service.price} size="lg" />
        {service.price.conditions && <span className={styles.priceNote}>{service.price.conditions}</span>}
      </div>

      {est && (
        <Field>
          <Field.Label>{est.quantityLabel}</Field.Label>
          <Field.Input type="number" inputMode="decimal" min={est.minQuantity} max={est.maxQuantity} step="any" value={Number.isFinite(quantity) ? quantity : ""} onChange={(e) => setQuantity(parseFloat(e.target.value))} />
          <Field.Hint>
            Entre {est.minQuantity} y {est.maxQuantity}
          </Field.Hint>
        </Field>
      )}

      {est && (error ? <Notice tone="warning">{error}</Notice> : result && (
        <div className={styles.result} aria-live="polite">
          {result.requiresQuote ? "Requiere presupuesto" : result.summary}
          <span className={styles.resultNote}>{result.disclaimer}</span>
        </div>
      ))}

      {service.addons.length > 0 && (
        <div>
          <Heading as="h3" size="xs">
            Complementos del proyecto
          </Heading>
          <table className={styles.addons}>
            <tbody>
              {service.addons.map((a) => (
                <tr key={a.label}>
                  <td>{a.label}</td>
                  <td>
                    <PriceTag price={a.price} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open ? (
        <RequestForm type="quote" serviceId={service.id} quantity={est && Number.isFinite(quantity) ? { value: quantity, unit: "m2" } : null} submitLabel={`Solicitar ${service.name.toLowerCase()}`} />
      ) : (
        <Button size="lg" block onClick={() => setOpen(true)}>
          Solicitar {service.name.toLowerCase()}
        </Button>
      )}
      {whatsapp && (
        <a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className={styles.sub}>
          O envíanos fotos por WhatsApp
        </a>
      )}
    </div>
  );
}
