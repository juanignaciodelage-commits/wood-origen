import type { Metadata } from "next";
import { ProductDetail } from "@/features/site/ProductDetail";
import { getCatalog, metadataFrom, orNotFound, redirectToCanonical } from "@/lib/public";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ returnTo?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const { item } = orNotFound(() => catalog.getProduct(slug));
  return metadataFrom(item.seo, `/productos/${item.slug}`);
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const search = await searchParams;
  const returnTo = typeof search.returnTo === "string" && search.returnTo.startsWith("/") && !search.returnTo.startsWith("//")
    ? search.returnTo
    : null;
  const catalog = await getCatalog();
  const resolved = orNotFound(() => catalog.getProduct(slug));
  redirectToCanonical(resolved, "/productos", slug);
  return <ProductDetail product={resolved.item} returnTo={returnTo} />;
}
