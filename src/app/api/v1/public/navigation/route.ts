import { publicGet } from "@/lib/http";

export const GET = publicGet((c) => ({
  data: {
    header: c.getCompany()?.navigation ?? [],
    categories: c.listCategories().map((x) => ({ label: x.name, href: `/categorias/${x.slug}` })),
    pages: c.listPages().map((p) => ({ label: p.title, href: `/p/${p.slug}` })),
  },
}));
