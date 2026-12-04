export const PRODUCT_SORTS = ["name", "price", "updated", "newest", "price_change", "supplier"] as const;
export const PRODUCT_GROUPS = ["none", "supplier", "category", "species", "material", "canonical", "availability"] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];
export type ProductGroup = (typeof PRODUCT_GROUPS)[number];

export const SORT_LABEL: Record<ProductSort, string> = {
  name: "Nombre",
  price: "Precio",
  updated: "Última modificación",
  newest: "Novedades",
  price_change: "Último cambio de precio",
  supplier: "Proveedor",
};

export const GROUP_LABEL: Record<ProductGroup, string> = {
  none: "Sin agrupar",
  supplier: "Proveedor",
  category: "Categoría",
  species: "Especie de madera",
  material: "Material",
  canonical: "Material canónico (vinculado)",
  availability: "Disponibilidad",
};
