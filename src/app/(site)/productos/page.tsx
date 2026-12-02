import type { Metadata } from "next";
import { Container } from "@/ui/primitives";
import { PageHeader } from "@/features/site/PageHeader";
import { ProductListing } from "@/features/site/ProductListing";
import { getCatalog } from "@/lib/public";
import { parseProductQuery } from "@/lib/product-query";

export const metadata: Metadata = { title: "Productos", alternates: { canonical: "/productos" } };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const search = await searchParams;
  const query = parseProductQuery(search);
  const result = (await getCatalog()).listProducts(query);
  return (
    <>
      <PageHeader crumbs={[{ label: "Inicio", href: "/" }, { label: "Productos" }]} title="Catálogo de productos" lead="Materiales de madera para exteriores, con filtros basados en las características reales de cada producto." />
      <Container>
        <ProductListing result={result} basePath="/productos" search={search} q={query.q ?? ""} />
      </Container>
    </>
  );
}
