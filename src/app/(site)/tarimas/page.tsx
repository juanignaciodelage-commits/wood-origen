import { getContainer } from "@/core/infrastructure/container";
import { FamilyCard } from "@/features/site/FamilyCard";
import { Container } from "@/ui/primitives";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function TarimasPage() {
  const container = await getContainer();
  const catalog = await container.publicContent.catalog();

  const categoryResult = catalog.getCategory("cat_tarimas");
  if (!categoryResult.item) return notFound();

  const category = categoryResult.item;
  const families = catalog.listFamiliesByCategory(category.id);
  const products = catalog.listProducts({ category: category.id });

  return (
    <>
      {/* Hero Section */}
      <section className="relative w-full h-screen flex items-center justify-center overflow-hidden bg-neutral-900">
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent z-10" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 50%, #8b5a2b 0%, transparent 50%), radial-gradient(circle at 80% 80%, #c9954d 0%, transparent 50%)",
          }}
        />

        <Container className="relative z-20 text-white py-20">
          <div className="max-w-2xl">
            <p className="text-green-400 font-semibold mb-4 text-sm uppercase tracking-wide">
              Tarimas de madera
            </p>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Terrazas duraderas y auténticas
            </h1>
            <p className="text-xl text-neutral-100 mb-8 leading-relaxed">
              Desde maderas naturales hasta opciones sostenibles. Cada lama cuenta una historia de
              durabilidad, belleza y conexión con la naturaleza.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="#familias"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700 transition-colors text-center"
              >
                Explorar familias
              </Link>
              <Link
                href="#productos"
                className="inline-block px-6 py-3 bg-white/10 text-white border border-white rounded font-semibold hover:bg-white/20 transition-colors text-center"
              >
                Ver productos
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Descripción */}
      <section className="py-16 bg-white">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">¿Por qué elegir tarimas de madera?</h2>
              <ul className="space-y-4 text-neutral-700">
                <li className="flex gap-3">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>
                    <strong>Durabilidad comprobada:</strong> Maderas tratadas y engineered que resisten
                    el tiempo y los elementos.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>
                    <strong>Estética natural:</strong> Cada lama es única. La madera envejece con
                    carácter.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>
                    <strong>Sostenibilidad:</strong> Opciones certificadas y maderas de rápido
                    crecimiento.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>
                    <strong>Versatilidad:</strong> Desde residencial hasta uso comercial de alto
                    tránsito.
                  </span>
                </li>
              </ul>
            </div>
            <div className="relative h-80 bg-neutral-200 rounded-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-200 to-amber-800 opacity-20" />
              <div className="flex items-center justify-center h-full text-neutral-500 text-center">
                <span>[Imagen de tarima en perspectiva]</span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Familias de productos */}
      <section id="familias" className="py-16 bg-neutral-50">
        <Container>
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-4">Familias de tarimas</h2>
            <p className="text-neutral-600 max-w-2xl">
              Cada familia está pensada para diferentes necesidades, presupuestos y filosofías. Desde lo
              clásico hasta lo innovador.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {families.map((family) => (
              <FamilyCard
                key={family.id}
                family={family}
                href={`/categorias/${category.slug}/${family.slug}`}
              />
            ))}
          </div>
        </Container>
      </section>

      {/* Productos destacados */}
      <section id="productos" className="py-16 bg-white">
        <Container>
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-4">Productos populares</h2>
            <p className="text-neutral-600">
              Nuestras opciones más solicitadas, con fichas técnicas y presupuesto online.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.items.slice(0, 6).map((product) => (
              <Link
                key={product.id}
                href={`/productos/${product.slug}`}
                className="group border border-neutral-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="relative h-48 w-full bg-neutral-100 overflow-hidden">
                  {product.image ? (
                    <Image
                      src={product.image.url}
                      alt={product.image.alt}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-neutral-400">
                      {product.name}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-2">{product.name}</h3>
                  <p className="text-sm text-neutral-600 mb-3 line-clamp-2">{product.tagline}</p>
                  {product.price && typeof product.price === "object" && "amount" in product.price ? (
                    <p className="text-blue-600 font-semibold">
                      ${product.price.amount}
                      <span className="text-xs text-neutral-500 ml-1">/{product.price.unit}</span>
                    </p>
                  ) : (
                    <p className="text-neutral-500 text-sm">Consultar precio</p>
                  )}
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href={`/categorias/${category.slug}`}
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700 transition-colors"
            >
              Ver todos los productos →
            </Link>
          </div>
        </Container>
      </section>

      {/* Servicios complementarios */}
      <section className="py-16 bg-green-50 border-t border-green-200">
        <Container>
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-4">Servicios complementarios</h2>
            <p className="text-neutral-600">Desde muestras hasta instalación y mantenimiento.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {["Muestras sin compromiso", "Instalación profesional", "Mantenimiento y restauración"].map(
              (service, idx) => (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-lg border border-green-200 text-center hover:shadow-md transition-shadow"
                >
                  <h3 className="font-semibold mb-3">{service}</h3>
                  <p className="text-neutral-600 text-sm mb-4">
                    Solicita asesoramiento personalizado y presupuesto.
                  </p>
                  <Link href="/contacto" className="text-blue-600 text-sm font-semibold hover:underline">
                    Solicitar →
                  </Link>
                </div>
              )
            )}
          </div>
        </Container>
      </section>

      {/* CTA Final */}
      <section className="py-16 bg-neutral-900 text-white">
        <Container>
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">¿Tienes dudas?</h2>
            <p className="text-neutral-300 mb-8">
              Nuestro equipo está disponible para asesorarte sin compromiso. Hablamos tu idioma: proyectos, presupuestos y materiales.
            </p>
            <Link
              href="/contacto"
              className="inline-block px-8 py-3 bg-blue-600 rounded font-semibold hover:bg-blue-700 transition-colors"
            >
              Contacta con nosotros
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}

export function generateMetadata() {
  return {
    title: "Tarimas | WOOD ORIGEN",
    description:
      "Tarimas de madera natural, modificada, bambú y composite. Desde maderas clásicas hasta opciones sostenibles.",
    openGraph: {
      title: "Tarimas de madera - WOOD ORIGEN",
      description:
        "Descubre nuestras opciones de tarimas para terrazas, jardines y piscinas. Calidad, durabilidad y estética natural.",
    },
  };
}
