import type { Metadata } from "next";
import { Container } from "@/ui/primitives";
import { PageHeader } from "@/features/site/PageHeader";
import { ProductListing } from "@/features/site/ProductListing";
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
  const result = catalog.listProducts({ ...query, category: category.id });
  const familyProducts = {
    ...result,
    items: result.items.filter((p) => p.id.startsWith("prd_")),
  };

  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Inicio", href: "/" },
          { label: "Categorías", href: "/categorias" },
          { label: category.name, href: `/categorias/${category.slug}` },
          { label: familyData.name },
        ]}
        title={familyData.name}
        lead={familyData.description}
      />
      <Container>
        <ProductListing
          result={familyProducts}
          basePath={`/categorias/${category.slug}/${familyData.slug}`}
          search={search}
          q={query.q ?? ""}
        />
      </Container>
    </>
  );
}
