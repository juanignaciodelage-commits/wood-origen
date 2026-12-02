"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Media, type MediaSource } from "../primitives/Media";
import styles from "./Gallery.module.css";

interface Ctx {
  images: MediaSource[];
  label: string;
  index: number;
  setIndex: (i: number) => void;
}
const GalleryCtx = createContext<Ctx | null>(null);
const useGallery = () => {
  const c = useContext(GalleryCtx);
  if (!c) throw new Error("Gallery.* debe usarse dentro de <Gallery>");
  return c;
};

/** Galería compuesta: <Gallery images label><Gallery.Viewport/><Gallery.Thumbs/></Gallery>. Sin imágenes muestra placeholders. */
function GalleryRoot({ images, label, children }: { images: MediaSource[]; label: string; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  return (
    <GalleryCtx.Provider value={{ images, label, index, setIndex }}>
      <div className={styles.gallery}>{children}</div>
    </GalleryCtx.Provider>
  );
}

function Viewport() {
  const { images, index, label } = useGallery();
  return (
    <div className={styles.viewport}>
      <Media image={images[index]} label={label} priority sizes="(max-width: 960px) 100vw, 55vw" />
    </div>
  );
}

function Thumbs() {
  const { images, index, setIndex, label } = useGallery();
  if (images.length < 2) return null;
  return (
    <div className={styles.thumbs}>
      {images.slice(0, 5).map((img, i) => (
        <button key={img.url} type="button" className={styles.thumb} aria-pressed={i === index} aria-label={`Ver imagen ${i + 1}`} onClick={() => setIndex(i)}>
          <Media image={img} label={`${label} ${i + 1}`} sizes="160px" />
        </button>
      ))}
    </div>
  );
}

export const Gallery = Object.assign(GalleryRoot, { Viewport, Thumbs });
