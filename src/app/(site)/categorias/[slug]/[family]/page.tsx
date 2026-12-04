import type { Metadata } from "next";
import { MasterCategory } from "@/features/site/MasterCategory";
import { getCatalog, metadataFrom, orNotFound, redirectToCanonical } from "@/lib/public";
import { parseProductQuery } from "@/lib/product-query";

type Props = {
  params: Promise<{ slug: string; family: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { family } = await params;
  const catalog = await getCatalog();
  const { item } = orNotFound(() => catalog.getFamily(family));
  return metadataFrom(item.seo, `/categorias/${item.categoryId}/${item.slug}`);
}

export default async function FamilyPage({ params, searchParams }: Props) {
  const { slug, family } = await params;
  const search = await searchParams;
  const catalog = await getCatalog();

  const categoryResult = orNotFound(() => catalog.getCategory(slug));
  const category = categoryResult.item;

  const familyResult = orNotFound(() => catalog.getFamily(family));
  const familyData = familyResult.item;

  if (familyData.categoryId !== category.id) {
    throw new Error("Family does not belong to this category");
  }

  redirectToCanonical(familyResult, `/categorias/${slug}`, family);

  const query = parseProductQuery(search);
  const result = catalog.listProducts({ ...query, category: category.id, family: familyData.id });

  return <MasterCategory category={category} families={catalog.listFamiliesByCategory(category.id)} selected={familyData} result={result} basePath={`/categorias/${category.slug}/${familyData.slug}`} search={search} q={query.q ?? ""}/>;
}
