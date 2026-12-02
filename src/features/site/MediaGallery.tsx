"use client";

import { Gallery } from "@/ui/composed/Gallery";
import type { MediaSource } from "@/ui/primitives/Media";

/** Wrapper cliente: la composición Gallery.* necesita estado, así que se monta aquí. */
export function MediaGallery({ images, label }: { images: MediaSource[]; label: string }) {
  return (
    <Gallery images={images} label={label}>
      <Gallery.Viewport />
      <Gallery.Thumbs />
    </Gallery>
  );
}
