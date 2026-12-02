import { notFound } from "@/core/domain/shared/errors";
import { publicGet } from "@/lib/http";

/** Un configurador es la definición pública del estimador de un servicio (slug del servicio). */
export const GET = publicGet<{ slug: string }>((c, { params }) => {
  const { item } = c.getService(params.slug);
  if (!item.estimator) throw notFound("Configurador");
  return { data: { slug: item.slug, name: item.name, serviceId: item.id, price: item.price, estimator: item.estimator, addons: item.addons } };
});
