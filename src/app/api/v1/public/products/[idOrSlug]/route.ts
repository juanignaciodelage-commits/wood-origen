import { detail, publicGet } from "@/lib/http";

export const GET = publicGet<{ idOrSlug: string }>((c, { params }) => detail(c.getProduct(params.idOrSlug)));
