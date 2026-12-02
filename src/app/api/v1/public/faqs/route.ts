import { publicGet } from "@/lib/http";

export const GET = publicGet((c, { url }) => ({ data: c.listFaqs({ featured: url.searchParams.get("featured") === "true" }) }));
