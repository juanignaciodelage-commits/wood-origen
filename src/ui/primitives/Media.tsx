import Image from "next/image";
import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import styles from "./Media.module.css";

export interface MediaSource {
  url: string;
  alt: string;
}

function hueFor(seed: string): number {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) % 360;
  return 22 + (h % 28); // tonos de madera: 22–50
}

/**
 * Imagen con fallback: si el CMS aún no tiene imagen, muestra un placeholder de veta de madera.
 * Rellena el contenedor padre (que debe tener tamaño/aspect-ratio).
 */
export function Media({
  image,
  label,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority,
  rounded,
  decorative,
  className,
}: {
  image: MediaSource | null | undefined;
  label: string;
  sizes?: string;
  priority?: boolean;
  rounded?: boolean;
  /** Fondo decorativo: el placeholder no muestra texto. */
  decorative?: boolean;
  className?: string;
}) {
  return (
    <div className={cx(styles.media, rounded && styles.rounded, className)}>
      {image ? (
        <Image src={image.url} alt={image.alt} fill sizes={sizes} priority={priority} unoptimized className={styles.img} />
      ) : (
        <div className={styles.placeholder} style={{ "--wood-h": hueFor(label) } as CSSProperties} role={decorative ? undefined : "img"} aria-label={decorative ? undefined : label} aria-hidden={decorative || undefined}>
          {!decorative && <span className={styles.label}>{label}</span>}
        </div>
      )}
    </div>
  );
}
