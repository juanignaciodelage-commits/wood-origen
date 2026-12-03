"use client";

import Image from "next/image";
import Link from "next/link";
import type { PublicFamily } from "@/core/application/public/dto";

export interface FamilyCardProps {
  family: PublicFamily;
  href: string;
}

export function FamilyCard({ family, href }: FamilyCardProps) {
  return (
    <Link href={href} className="group block overflow-hidden rounded-lg border border-neutral-200 hover:shadow-md transition-shadow">
      <div className="relative h-32 w-full overflow-hidden bg-neutral-100">
        {family.image ? (
          <Image
            src={family.image.url}
            alt={family.image.alt}
            fill
            className="object-cover group-hover:scale-105 transition-transform"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-neutral-400 text-sm">
            {family.name}
          </div>
        )}
      </div>
      <div className="p-3">
        <h4 className="font-medium">{family.name}</h4>
      </div>
    </Link>
  );
}
