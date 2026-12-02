import { notFound } from "@/core/domain/shared/errors";
import { publicGet } from "@/lib/http";

export const GET = publicGet((c) => {
  const company = c.getCompany();
  if (!company) throw notFound("Empresa");
  return { data: company };
});
