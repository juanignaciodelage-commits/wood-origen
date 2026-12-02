import { detail, publicGet } from "@/lib/http";

export const GET = publicGet<{ slug: string }>((c, { params }) => detail(c.getProject(params.slug)));
