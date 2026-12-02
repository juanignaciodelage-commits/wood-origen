import { publicGet } from "@/lib/http";
import { parseProductQuery } from "@/lib/product-query";

/** ?category=&q=&sort=relevance|name|price_asc|price_desc&page=&pageSize=&attr.Tono=Claro */
export const GET = publicGet((c, { url }) => {
  const { items, meta, facets, sort } = c.listProducts(parseProductQuery(url.searchParams));
  return { data: items, meta: { ...meta, sort }, facets };
});
