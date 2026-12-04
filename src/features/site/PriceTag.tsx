import { formatPrice, isPriced, type Price } from "@/core/domain/shared/price";
import { cx } from "@/lib/cx";
import styles from "./PriceTag.module.css";

/** Muestra un precio público. Un precio ausente o bajo consulta nunca se pinta como 0. */
export function PriceTag({ price, size = "md", showNote = false, className }: { price: Price; size?: "sm" | "md" | "lg"; showNote?: boolean; className?: string }) {
  if (price?.indicative) return <span className={cx(styles.price, styles[size], className)}>Consultar presupuesto</span>;
  const priced = isPriced(price);
  const note = showNote && priced ? [price.taxIncluded === true ? "IVA incluido" : price.taxIncluded === false ? "+ IVA" : null, price.indicative ? "precio orientativo" : null, price.conditions || null].filter(Boolean).join(" · ") : "";
  return (
    <span className={cx(styles.price, styles[size], className)}>
      <span className={styles.line}>
        {priced && price.kind === "from" ? <><span className={styles.prefix}>desde</span>{" "}</> : null}
        {formatPrice(price)}
      </span>
      {note ? <span className={styles.note}>{note}</span> : null}
    </span>
  );
}
