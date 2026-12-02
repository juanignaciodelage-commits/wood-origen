"use client";

import { useState } from "react";
import type { PublicProduct } from "@/core/application/public/dto";
import { AVAILABILITY_LABEL } from "@/core/domain/content/entities";
import { Badge, Button, Heading, Stack } from "@/ui/primitives";
import { PriceTag } from "./PriceTag";
import { RequestForm } from "./RequestForm";
import styles from "./forms.module.css";

/** Selector de variante + solicitud de muestra / presupuesto. */
export function ProductPanel({ product }: { product: PublicProduct }) {
  const [variantId, setVariantId] = useState<string | null>(product.variants[0]?.id ?? null);
  const [mode, setMode] = useState<"quote" | "sample" | null>(null);
  const variant = product.variants.find((v) => v.id === variantId) ?? null;
  const price = variant?.price ?? product.price;
  const availability = variant?.availability ?? product.availability;

  return (
    <div className={styles.panel}>
      <div className={styles.priceBox}>
        <PriceTag price={price} size="lg" showNote />
        <Badge tone={availability === "in_stock" ? "success" : "outline"}>{AVAILABILITY_LABEL[availability]}</Badge>
      </div>

      {product.variants.length > 0 && (
        <Stack gap={2}>
          <Heading as="h3" size="xs">
            Variante
          </Heading>
          <div className={styles.variants}>
            {product.variants.map((v) => (
              <button key={v.id} type="button" className={styles.variant} aria-pressed={v.id === variantId} onClick={() => setVariantId(v.id)}>
                {v.colorHex && <span className={styles.dot} style={{ background: v.colorHex }} />}
                {v.name}
              </button>
            ))}
          </div>
          {variant && variant.lengths.length > 0 && <p className={styles.sub}>Largos disponibles: {variant.lengths.join(" · ")}</p>}
          {variant && variant.attributes.length > 0 && (
            <p className={styles.sub}>{variant.attributes.map((a) => `${a.label}: ${a.value}`).join(" · ")}</p>
          )}
        </Stack>
      )}

      {mode ? (
        <>
          <Heading as="h3" size="xs">
            {mode === "sample" ? "Solicitar muestra" : "Solicitar presupuesto"}
          </Heading>
          <RequestForm key={mode + variantId} type={mode} productId={product.id} variantId={variantId} submitLabel={mode === "sample" ? "Pedir muestra" : "Solicitar presupuesto"} />
          <Button variant="ghost" size="sm" onClick={() => setMode(null)}>
            Cancelar
          </Button>
        </>
      ) : (
        <Stack gap={2}>
          {product.canRequestQuote && (
            <Button size="lg" block onClick={() => setMode("quote")}>
              Solicitar presupuesto
            </Button>
          )}
          {product.variants.length > 0 && (
            <Button variant="secondary" block onClick={() => setMode("sample")}>
              Pedir una muestra
            </Button>
          )}
        </Stack>
      )}
    </div>
  );
}
