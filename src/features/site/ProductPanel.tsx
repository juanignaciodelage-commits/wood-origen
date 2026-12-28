"use client";
import { useState } from "react";
import type { PublicProduct } from "@/core/application/public/dto";
import { Button, Heading, Stack } from "@/ui/primitives";
import { PriceTag } from "./PriceTag";
import { RequestForm } from "./RequestForm";
import { CONTRACT_MODE_LABEL } from "@/core/domain/content/entities";
import { variantCombinations, variantForColor } from "@/core/domain/content/variant-combinations";
import styles from "./forms.module.css";

export function ProductPanel({
  product,
  variantId,
  onVariantChange,
  preview = false,
}: {
  product: PublicProduct;
  variantId: string | null;
  onVariantChange: (id: string) => void;
  preview?: boolean;
}) {
  const [showForm, setShowForm] = useState(false);
  const [length, setLength] = useState("");
  const [surface, setSurface] = useState("");
  const [waste, setWaste] = useState("10");
  const [service, setService] = useState(
    product.contractModes.includes("supply_install")
      ? "supply_install"
      : product.contractModes.find((option) => option !== "supply") ?? product.contractModes[0] ?? "",
  );

  const variant = product.variants.find((item) => item.id === variantId) ?? null;
  const price = variant?.price ?? product.price;
  const decking = product.category?.id === "cat_tarimas";
  const area = decking || product.category?.id === "cat_revestimientos";
  const base = Number(surface);
  const extra = Number(waste);
  const quantity = area && Number.isFinite(base) && base > 0 && Number.isFinite(extra) && extra >= 0 && extra <= 50
    ? Math.ceil(base * (1 + extra / 100) * 100) / 100
    : null;
  const combinations = decking ? variantCombinations(product.variants) : null;
  const colors = combinations
    ? [...new Set(combinations.map((item) => item.colorName).filter((value): value is string => Boolean(value)))]
    : [];
  const selectedColor = variant?.colorName ?? "";
  const selectedFormat = variant?.formatName ?? "";
  const formats = combinations?.filter((item) => item.colorName === selectedColor) ?? [];

  const choose = (id: string) => {
    onVariantChange(id);
    setLength("");
  };

  const note = [
    `Producto: ${product.name}`,
    variant ? `Variante: ${variant.name}` : null,
    length ? `Largo elegido: ${length}` : null,
    quantity ? `Superficie base: ${base} m²; con ajuste: ${quantity} m²` : null,
    decking && service ? `Servicio: ${CONTRACT_MODE_LABEL[service]}` : null,
  ].filter(Boolean).join("\n");

  return (
    <div className={styles.panel}>
      <div className={styles.priceBox}>
        <span className={styles.sub}>Diseño, suministro e instalación</span>
        <PriceTag price={price} size="lg" showNote />
        <p className={styles.sub}>Disponibilidad y alcance a confirmar.</p>
      </div>

      {product.variants.length > 0 && (
        <Stack gap={2}>
          {combinations ? (
            <>
              <Heading as="h3" size="xs">Elige un color</Heading>
              <div className={styles.variants}>
                {colors.map((color) => (
                  <button
                    type="button"
                    className={styles.variant}
                    key={color}
                    aria-pressed={color === selectedColor}
                    onClick={() => {
                      const match = variantForColor(combinations, color, selectedFormat);
                      if (match) choose(match.id);
                    }}
                  >
                    {color}
                  </button>
                ))}
              </div>
              <Heading as="h3" size="xs">Elige un formato</Heading>
              <div className={styles.variants}>
                {formats.map((item) => (
                  <button type="button" className={styles.variant} key={item.id} aria-pressed={item.id === variantId} onClick={() => choose(item.id)}>
                    {item.formatName}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <Heading as="h3" size="xs">Elige una variante</Heading>
              <div className={styles.variants}>
                {product.variants.map((item) => (
                  <button type="button" className={styles.variant} key={item.id} aria-pressed={item.id === variantId} onClick={() => choose(item.id)}>
                    {item.colorHex && <span className={styles.dot} style={{ background: item.colorHex }} />}
                    {item.name}
                  </button>
                ))}
              </div>
            </>
          )}
          {(variant?.attributes?.length ?? 0) > 0 && (
            <dl className={styles.attributes}>
              {(variant?.attributes ?? []).map((attribute, index) => (
                <div key={`${attribute.label}-${index}`}>
                  <dt>{attribute.label}</dt>
                  <dd>{attribute.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </Stack>
      )}

      <details className={styles.setup}>
        <summary>Preparar mi proyecto</summary>
        <div className={styles.setupBody}>
          {(variant?.lengths?.length ?? 0) > 0 && (
            <label className={styles.choice}>
              Largo disponible
              <select value={length} onChange={(event) => setLength(event.target.value)}>
                <option value="">Por confirmar</option>
                {(variant?.lengths ?? []).map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          )}
          {area && (
            <div className={styles.quantity}>
              <Heading as="h3" size="xs">Superficie orientativa</Heading>
              <div className={styles.two}>
                <label className={styles.choice}>Superficie (m²)<input type="number" min="0" step="0.01" value={surface} onChange={(event) => setSurface(event.target.value)} placeholder="20" /></label>
                <label className={styles.choice}>Ajuste por cortes (%)<input type="number" min="0" max="50" step="1" value={waste} onChange={(event) => setWaste(event.target.value)} /></label>
              </div>
              {quantity !== null && (
                <div className={styles.result}>
                  Material orientativo: {quantity.toLocaleString("es-ES")} m²
                  <span className={styles.resultNote}>La cantidad final depende del despiece y del formato comercial.</span>
                </div>
              )}
            </div>
          )}
          {decking && product.contractModes.filter((option) => option !== "supply").length > 0 && (
            <label className={styles.choice}>
              Servicio
              <select value={service} onChange={(event) => {
                const selected = product.contractModes.find((option) => option === event.target.value);
                if (selected) setService(selected);
              }}>
                {product.contractModes.filter((option) => option !== "supply").map((option) => (
                  <option key={option} value={option}>{CONTRACT_MODE_LABEL[option]}</option>
                ))}
              </select>
            </label>
          )}
        </div>
      </details>

      {showForm ? (
        <>
          <Heading as="h3" size="xs">Solicitar presupuesto</Heading>
          <RequestForm
            key={`${variantId}-${length}-${quantity}-${service}`}
            type={decking && !product.canRequestQuote ? "contact" : "quote"}
            productId={decking && !product.canRequestQuote ? null : product.id}
            variantId={decking && !product.canRequestQuote ? null : variantId}
            quantity={quantity !== null ? { value: quantity, unit: "m2" } : null}
            messagePrefix={note}
            submitLabel="Solicitar presupuesto"
          />
          <Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
        </>
      ) : (
        <Stack gap={2}>
          {(product.canRequestQuote || decking) && (
            <Button
              size="lg"
              block
              disabled={preview}
              onClick={() => {
                setShowForm(true);
                requestAnimationFrame(() => document.querySelector(`[data-product-quote="${product.id}"]`)?.scrollIntoView({ block: "nearest" }));
              }}
            >
              Elegir para mi proyecto
            </Button>
          )}
        </Stack>
      )}
    </div>
  );
}
