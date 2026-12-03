"use client";

import { useState } from "react";
import Image from "next/image";
import type { PublicImage } from "@/core/application/public/dto";

export interface ImageGalleryProps {
  images: PublicImage[];
  alt: string;
  mainImageUrl?: string;
}

export function ImageGallery({ images, alt, mainImageUrl }: ImageGalleryProps) {
  const allImages = mainImageUrl 
    ? [{ url: mainImageUrl, alt }, ...images]
    : images.length > 0 
      ? images 
      : [{ url: "https://via.placeholder.com/600x600?text=Sin+imagen", alt: "Imagen no disponible" }];

  const [selectedIdx, setSelectedIdx] = useState(0);
  const selected = allImages[selectedIdx];

  return (
    <div className="space-y-4">
      <div className="relative w-full aspect-square overflow-hidden rounded-lg bg-neutral-100">
        <Image
          src={selected.url}
          alt={selected.alt}
          fill
          className="object-cover"
        />
      </div>

      {allImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {allImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIdx(idx)}
              className={`relative h-20 w-20 rounded border-2 overflow-hidden flex-shrink-0 ${
                idx === selectedIdx ? "border-blue-600" : "border-neutral-300"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
