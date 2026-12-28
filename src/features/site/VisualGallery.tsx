"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { VisualFamily, VisualResource } from "@/core/application/public/visual-library";
import styles from "./VisualGallery.module.css";

type Props = {
  families: VisualFamily[];
  resources: VisualResource[];
};

export function VisualGallery({ families, resources }: Props) {
  const [family, setFamily] = useState<VisualFamily>("Todas");
  const [useFilter, setUseFilter] = useState<"Todas"|"Aplicación"|"Detalle"|"Proceso">("Todas");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const visibleResources = resources.filter((resource) =>
    (family === "Todas" || resource.family === family) &&
    (useFilter === "Todas" ||
      (useFilter === "Aplicación" && (resource.subfamily === "Aplicación" || resource.subfamily?.includes("aplicación"))) ||
      (useFilter === "Detalle" && (resource.subfamily === "Detalle" || resource.family === "Detalles constructivos")) ||
      (useFilter === "Proceso" && resource.subfamily === "Proceso")),
  );

  useEffect(() => {
    if (selectedIndex === null) return;
    closeButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedIndex(null);
      if (event.key === "ArrowLeft") {
        setSelectedIndex((current) =>
          current === null ? null : (current - 1 + visibleResources.length) % visibleResources.length,
        );
      }
      if (event.key === "ArrowRight") {
        setSelectedIndex((current) =>
          current === null ? null : (current + 1) % visibleResources.length,
        );
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, visibleResources.length]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedIndex]);

  const selected = selectedIndex === null ? null : visibleResources[selectedIndex];
  let touchStartX: number | null = null;

  return (
    <>
      <div className={styles.filters} role="toolbar" aria-label="Filtrar inspiración por familia">
        {families.map((item) => (
          <button
            type="button"
            key={item}
            className={family === item ? styles.filterActive : styles.filter}
            aria-pressed={family === item}
            onClick={() => {
              setFamily(item);
              setSelectedIndex(null);
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <div className={styles.filters} role="toolbar" aria-label="Filtrar inspiración por tipo de uso">
        {(["Todas","Aplicación","Detalle","Proceso"] as const).map((item)=>(
          <button
            type="button"
            key={item}
            className={useFilter===item?styles.filterActive:styles.filter}
            aria-pressed={useFilter===item}
            onClick={()=>{setUseFilter(item);setSelectedIndex(null)}}
          >
            {item}
          </button>
        ))}
      </div>

      <div className={styles.gallery} aria-live="polite">
        {visibleResources.map((resource, index) => (
          <button
            type="button"
            className={`${styles.tile} ${styles[`tile${(index % 7) + 1}`]}`}
            key={resource.id}
            onClick={() => setSelectedIndex(index)}
            aria-label={`Abrir ${resource.name}`}
          >
            <Image
              src={resource.src}
              alt={resource.alt}
              fill
              sizes="(max-width:700px) 50vw, (max-width:1100px) 33vw, 25vw"
              className={styles.tileImage}
            />
            <span className={styles.tileShade} />
            <span className={styles.tileCaption}>
              <span>{resource.kind === "recreacion-ia" ? "Recreación conceptual" : "Referencia visual"}</span>
              <strong>{resource.name}</strong>
            </span>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          onTouchStart={(event) => {
            touchStartX = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            if (touchStartX === null || selectedIndex === null) return;
            const delta = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
            if (Math.abs(delta) > 50) {
              setSelectedIndex((current) =>
                current === null
                  ? null
                  : (current + (delta < 0 ? 1 : -1) + visibleResources.length) % visibleResources.length,
              );
            }
            touchStartX = null;
          }}
        >
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.close}
            onClick={() => setSelectedIndex(null)}
            aria-label="Cerrar"
          >
            ×
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowPrevious}`}
            onClick={() =>
              selectedIndex !== null &&
              setSelectedIndex(
                (selectedIndex - 1 + visibleResources.length) % visibleResources.length,
              )
            }
            aria-label="Imagen anterior"
          >
            ←
          </button>
          <div className={styles.lightboxMedia}>
            <Image
              src={selected.src}
              alt={selected.alt}
              fill
              sizes="90vw"
              className={styles.lightboxImage}
              priority
            />
          </div>
          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowNext}`}
            onClick={() =>
              selectedIndex !== null &&
              setSelectedIndex((selectedIndex + 1) % visibleResources.length)
            }
            aria-label="Imagen siguiente"
          >
            →
          </button>
          <div className={styles.lightboxDetails}>
            <span>{selected.kind === "recreacion-ia" ? "Recreación conceptual" : "Referencia visual"}</span>
            <h2>{selected.name}</h2>
            <p>{selected.family}{selected.subfamily ? ` · ${selected.subfamily}` : ""}</p>
            {selected.materials && selected.materials.length > 0 && (
              <p>Materiales: {selected.materials.join(", ")}</p>
            )}
            <div className={styles.lightboxActions}>
              <Link href={selected.serviceHref}>Ver servicio</Link>
              <Link href={`/contacto?proyecto=${encodeURIComponent(selected.id)}`}>
                Quiero algo parecido
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
