"use client";

import Image from "next/image";
import Link from "next/link";
import type { PublicCategory } from "@/core/application/public/dto";

export interface CategoryCardProps {
  category: PublicCategory;
  href: string;
}

export function CategoryCard({ category, href }: CategoryCardProps) {
  return (
    <Link href={href} className="group block overflow-hidden rounded-lg border border-neutral-200 hover:shadow-lg transition-shadow">
      <div className="relative h-48 w-full overflow-hidden bg-neutral-100">
        {category.image ? (
          <Image
            src={category.image.url}
            alt={category.image.alt}
            fill
            className="object-cover group-hover:scale-105 transition-transform"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-neutral-400">
            <span>Sin imagen</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg">{category.name}</h3>
        <p className="text-sm text-neutral-600 mt-2 line-clamp-2">{category.description}</p>
        <div className="mt-3 text-xs text-neutral-500">{category.productCount} productos</div>
      </div>
    </Link>
  );
}
