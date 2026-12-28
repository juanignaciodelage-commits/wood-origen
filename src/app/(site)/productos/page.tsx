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
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Inicio", href: "/" }, { label: "Materiales" }]}
        title="Materiales para tu exterior"
        lead="Explora maderas y acabados por aplicación. Elige una muestra como punto de partida y revisaremos la variante contigo."
      />
      <Container>
        <nav className={listingStyles.catalogNav} aria-label="Familias de materiales">
          <Link href="/productos">Todos los materiales</Link>
          <Link href="/categorias/tarimas">Tarimas</Link>
          <Link href="/revestimientos">Revestimientos</Link>
          <Link href="/vallas">Vallas y cerramientos</Link>
          <Link href="/pergolas">Pérgolas y estructuras</Link>
        </nav>
        <ProductListing result={result} basePath="/productos" search={search} q={query.q ?? ""} />
      </Container>
    </>
  );
}
