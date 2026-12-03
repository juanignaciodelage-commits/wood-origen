import { publicGet } from "@/lib/http";

export const GET = publicGet<{ slug: string }>((catalog, { params }) => {
  const r = catalog.getFamily(params.slug);
  const allProducts = catalog.allProducts();
  const familyProductIds = new Set(allProducts.filter((p) => p.familyId === r.item.id).map((p) => p.id));

  const listResult = catalog.listProducts();
  const familyProducts = listResult.items.filter((p) => familyProductIds.has(p.id));

  return {
    data: r.item,
    products: familyProducts,
    meta: { ...listResult.meta, matchedBy: r.matchedBy, canonicalSlug: r.item.slug },
  };
});




