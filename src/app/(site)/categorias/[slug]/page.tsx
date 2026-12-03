import type { Metadata } from "next";
import { Container } from "@/ui/primitives";
import { PageHeader } from "@/features/site/PageHeader";
import { ProductListing } from "@/features/site/ProductListing";
import { getCatalog, metadataFrom, orNotFound, redirectToCanonical } from "@/lib/public";
import { parseProductQuery } from "@/lib/product-query";
import { FamilyCard } from "@/features/site/FamilyCard";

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
  const search = await searchParams;
  const catalog = await getCatalog();
  const resolved = orNotFound(() => catalog.getCategory(slug));
  redirectToCanonical(resolved, "/categorias", slug);
  const category = resolved.item;
  const families = catalog.listFamiliesByCategory(category.id);
  const query = parseProductQuery(search);
  const result = catalog.listProducts({ ...query, category: category.id });

  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Inicio", href: "/" },
          { label: "Categorías", href: "/categorias" },
          { label: category.name },
        ]}
        title={category.name}
        lead={category.description}
      />
      <Container>
        {families.length > 0 && (
          <section className="py-8 border-b border-neutral-200">
            <h2 className="text-2xl font-semibold mb-6">Familias de productos</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {families.map((family) => (
                <FamilyCard
                  key={family.id}
                  family={family}
                  href={`/categorias/${category.slug}/${family.slug}`}
                />
              ))}
            </div>
          </section>
        )}
        <section className="py-8">
          <h2 className="text-2xl font-semibold mb-6">Productos</h2>
          <ProductListing
            result={result}
            basePath={`/categorias/${category.slug}`}
            search={search}
            q={query.q ?? ""}
          />
        </section>
      </Container>
    </>
  );
}

