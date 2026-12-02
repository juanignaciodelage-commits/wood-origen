import { publicGet } from "@/lib/http";

export const GET = publicGet((c) => ({ data: c.getCompany()?.serviceAreas ?? [] }));
