import type { Metadata } from "next";
import { Container } from "@/ui/primitives";
import { PageHeader } from "@/features/site/PageHeader";
import { getCatalog } from "@/lib/public";
import { CategoryCard } from "@/features/site/CategoryCard";

export const metadata: Metadata = {
  title: "Categorías",
  description: "Explora todas nuestras categorías de productos de madera y derivados",
};

export default async function CategoriesPage() {
  const catalog = await getCatalog();
  const categories = catalog.listCategories();

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Inicio", href: "/" }, { label: "Categorías" }]}
        title="Categorías"
        lead="Explora nuestras categorías de productos"
      />
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-8">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              href={`/categorias/${category.slug}`}
            />
          ))}
        </div>
      </Container>
    </>
  );
}
