import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/ui/primitives";
import { PageHeader } from "@/features/site/PageHeader";
import { ProductListing } from "@/features/site/ProductListing";
import { getCatalog } from "@/lib/public";
import { parseProductQuery } from "@/lib/product-query";
import listingStyles from "@/features/site/listing.module.css";

export const metadata: Metadata = { title: "Productos", alternates: { canonical: "/productos" } };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const search = await searchParams;
  const query = parseProductQuery(search);
  const catalog = await getCatalog();
  const raw = catalog.listProducts(query);
  const items = raw.items.filter((product) => product.category?.id !== "cat_pergolas");
  const result = {
    ...raw,
    items,
    meta: {
      ...raw.meta,
      total: items.length,
      totalPages: items.length > 0 ? 1 : 0,
    },
  };
  const categories = catalog.listCategories().map((category) => ({
    ...category,
    productCount: items.filter((product) => product.category?.id === category.id).length,
  }));
  const families = [...new Map(
    catalog.listFamilies()
      .filter((family) => raw.items.some((product) => product.category?.id === family.categoryId))
      .map((family) => [family.name.trim().toLocaleLowerCase("es"), family]),
  ).values()];
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Inicio", href: "/" }, { label: "Materiales" }]}
        title="Materiales para tu exterior"
        lead="Explora maderas y acabados por aplicación. Elige una muestra como punto de partida y revisaremos la variante contigo."
      />
      <Container>
        <div className={listingStyles.catalogShell}>
          <aside className={listingStyles.categoryRail} aria-label="Categorías">
            <h2>Familias</h2>
            <Link href="/productos" className={!query.category ? listingStyles.categoryActive : undefined}>
              <span>Todos</span>
              <small>{result.meta.total}</small>
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/productos?category=${encodeURIComponent(category.slug)}`}
                className={query.category === category.slug ? listingStyles.categoryActive : undefined}
              >
                <span>{category.name}</span>
                <small>{category.productCount}</small>
              </Link>
            ))}
          </aside>
          <div className={listingStyles.catalogMain}>
            <nav className={listingStyles.catalogNav} aria-label="Familias de materiales">
              <Link href="/productos" className={!query.family ? listingStyles.familyActive : undefined}>Todas las familias</Link>
              {families.slice(0, 8).map((family) => (
                <Link
                  key={family.id}
                  href={`/productos?family=${encodeURIComponent(family.slug)}`}
                  className={query.family === family.slug ? listingStyles.familyActive : undefined}
                >
                  {family.name}
                </Link>
              ))}
            </nav>
        <ProductListing result={result} basePath="/productos" search={search} q={query.q ?? ""} />
          </div>
        </div>
      </Container>
    </>
  );
}
