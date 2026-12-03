import { publicGet } from "@/lib/http";

export const GET = publicGet<{ categoryId?: string }>((catalog, { params }) => {
  const categoryId = params?.categoryId;
  if (categoryId) {
    return { data: catalog.listFamiliesByCategory(categoryId) };
  }
  return { data: catalog.listFamilies() };
});


