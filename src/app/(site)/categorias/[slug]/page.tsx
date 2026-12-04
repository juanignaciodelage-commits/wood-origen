import { redirect as woPergolaRedirect } from "next/navigation";
import type { Metadata } from "next";
import { MasterCategory } from "@/features/site/MasterCategory";
import { getCatalog, metadataFrom, orNotFound, redirectToCanonical } from "@/lib/public";
import { parseProductQuery } from "@/lib/product-query";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const { item } = orNotFound(() => catalog.getCategory(slug));
  return metadataFrom(item.seo, `/categorias/${item.slug}`);
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  if (slug === "pergolas") woPergolaRedirect("/pergolas");
  const search = await searchParams;
  const catalog = await getCatalog();
  const resolved = orNotFound(() => catalog.getCategory(slug));
  redirectToCanonical(resolved, "/categorias", slug);
  const category = resolved.item;
  const families = catalog.listFamiliesByCategory(category.id);
  const query = parseProductQuery(search);
  const result = catalog.listProducts({ ...query, category: category.id });

  return <MasterCategory category={category} families={families} result={result} basePath={`/categorias/${category.slug}`} search={search} q={query.q ?? ""}/>;
}
