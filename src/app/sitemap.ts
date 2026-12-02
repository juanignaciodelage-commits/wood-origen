import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getCatalog } from "@/lib/public";

export const dynamic = "force-dynamic";

/** Solo contenido publicado e indexable. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  return catalog.sitemapEntries().map((e) => ({
    url: `${SITE_URL}${e.path}`,
    lastModified: e.lastModified ?? undefined,
  }));
}
