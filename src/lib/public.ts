import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { isAppError } from "@/core/domain/shared/errors";
import { getContainer } from "@/core/infrastructure/container";
import type { PublicSeo, Resolved } from "@/core/application/public/dto";

/** Catálogo público de la petición actual (una sola lectura por render). */
export const getCatalog = cache(async () => (await getContainer()).publicContent.catalog());

/** Resuelve contenido público; retirado o inexistente → 404 de la web. */
export function orNotFound<T>(run: () => Resolved<T>): Resolved<T> {
  try {
    return run();
  } catch (e) {
    if (isAppError(e) && (e.code === "not_found" || e.code === "gone")) notFound();
    throw e;
  }
}

/** Si se entró por ID o slug antiguo, redirige al slug vigente (301/308). */
export function redirectToCanonical(resolved: Resolved<{ slug: string }>, base: string, requestedSlug: string) {
  if (resolved.matchedBy !== "slug" && resolved.item.slug !== requestedSlug) {
    permanentRedirect(`${base}/${resolved.item.slug}`);
  }
}

export function metadataFrom(seo: PublicSeo, path: string): Metadata {
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonical ?? path },
    robots: seo.indexable ? undefined : { index: false, follow: false },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: path,
      type: "website",
      images: seo.ogImage ? [{ url: seo.ogImage.url, alt: seo.ogImage.alt }] : undefined,
    },
  };
}
