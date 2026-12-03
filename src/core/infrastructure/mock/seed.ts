import { COLLECTIONS, COMPANY_ID, type CollectionKey, type ContentRecord } from "../../domain/content/collections";
import type { ContentRepository } from "../../application/ports";

/**
 * DATOS MOCK (solo desarrollo/demo). Todo lo que sea de mentira vive en esta carpeta.
 * Para eliminarlos: borra `src/core/infrastructure/mock/`, `prisma/seed.ts` y las líneas
 * marcadas con "MOCK" en container.ts y tests/helpers.ts.
 */
type Input = Record<string, unknown>;

const price = (kind: "exact" | "from" | "range" | "on_request", amount: string | null, unit: string, extra: Input = {}) => ({
  kind,
  amount,
  unit,
  taxIncluded: true,
  taxRate: "21",
  indicative: true,
  ...extra,
});

const attr = (tono: string, mant: string, uso: string) => [
  { label: "Tono", value: tono },
  { label: "Mantenimiento", value: mant },
  { label: "Uso", value: uso },
];

const decking = (
  id: string,
  name: string,
  tagline: string,
  from: string | null,
  badge: string,
  colors: [string, string][],
  lengths: string[],
  attrs: { mant: string; uso: string },
  cost: string,
  extra: Input = {},
  familyId: string = "fam_tarimas_naturales",
) => ({
  id,
  data: {
    slug: name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-"),
    name,
    tagline,
    description: `${tagline}. Disponible en distintos largos y acabados. Asesoramiento incluido para elegir el material más adecuado a tu proyecto.`,
    categoryId: "cat_tarimas",
    familyId,
    badge,
    applications: ["Terrazas", "Jardines", "Piscinas"],
    specs: [
      { label: "Escuadría", value: "145 × 21 mm" },
      { label: "Origen", value: "Verificado por proveedor" },
    ],
    variants: colors.map(([tone, hex], i) => ({
      id: `${id}_v${i + 1}`,
      name: tone,
      colorHex: hex,
      lengths,
      attributes: attr(tone === "Oscuro" ? "Oscuro" : tone === "Natural" ? "Claro" : "Medio", attrs.mant, attrs.uso),
      availability: "made_to_order",
      price: from ? price("from", from, "m2") : price("on_request", null, "m2"),
      internal: { purchaseCost: cost, supplierRef: `REF-${id}-${i + 1}` },
    })),
    availability: "made_to_order",
    contractModes: ["supply", "supply_install"],
    price: from ? price("from", from, "m2") : price("on_request", null, "m2"),
    featured: true,
    internal: {
      internalCode: id.toUpperCase(),
      supplierName: "Proveedor demo S.L.",
      supplierRef: `PD-${id}`,
      purchaseCost: cost,
      marginPct: "32.5",
      privateNotes: "Dato interno de ejemplo: no se publica.",
      internalReviewStatus: "approved",
      selectedForWeb: true,
    },
    seo: {},
    ...extra,
  },
});

const pergola = (id: string, slug: string, name: string, tagline: string, from: string, cost: string) => ({
  id,
  data: {
    slug,
    name,
    tagline,
    description: `${tagline}. Estructura de pino laminado tratado, diseñada a medida y montada por nuestro equipo.`,
    categoryId: "cat_pergolas",
    applications: ["Terrazas", "Zonas de comedor exterior", "Porches"],
    specs: [
      { label: "Material", value: "Pino laminado tratado" },
      { label: "Acabado", value: "Lasur al agua" },
    ],
    variants: [],
    availability: "made_to_order",
    contractModes: ["supply", "supply_install"],
    price: price("from", from, "project", { conditions: "Solo estructura; cubierta y montaje aparte." }),
    featured: true,
    internal: { internalCode: id.toUpperCase(), supplierName: "Taller propio", purchaseCost: cost, marginPct: "28", internalReviewStatus: "approved", selectedForWeb: true },
    seo: {},
  },
});

const simple = (id: string, categoryId: string, slug: string, name: string, tagline: string, extra: Input = {}) => ({
  id,
  data: {
    slug,
    name,
    tagline,
    description: `${tagline}. Consúltanos para medidas, acabados y plazos.`,
    categoryId,
    applications: [],
    price: price("on_request", null, "unit"),
    availability: "on_request",
    seo: {},
    ...extra,
  },
});

export const SEED: Record<CollectionKey, { id: string; data: Input }[]> = {
  company: [
    {
      id: COMPANY_ID,
      data: {
        name: "Wood Origen",
        tagline: "Madera para exteriores e interiores",
        description: "Asesoramos, gestionamos la compra con los mejores proveedores e instalamos con un equipo profesional.",
        email: "hola@woodorigen.example",
        phone: "+34 600 000 000",
        whatsapp: "+34 600 000 000",
        address: "Barcelona y Maresme",
        hours: "Lun–Vie · 9:00–18:00",
        serviceAreas: [
          { name: "Barcelona", description: "Ciudad y área metropolitana" },
          { name: "Maresme", description: "Toda la comarca" },
        ],
        navigation: [
          { label: "Tarimas", href: "/categorias/tarimas" },
          { label: "Pérgolas", href: "/categorias/pergolas" },
          { label: "Vallas", href: "/categorias/vallas-y-celosias" },
          { label: "Revestimientos", href: "/categorias/revestimientos" },
          { label: "Servicios", href: "/servicios" },
          { label: "Proyectos", href: "/proyectos" },
        ],
        headerCta: { label: "Solicitar estudio", href: "/contacto" },
        hero: {
          eyebrow: "Carpintería especializada",
          title: "Madera que mejora tu espacio exterior",
          subtitle:
            "Te asesoramos para elegir el material ideal, gestionamos la compra con los mejores proveedores y lo instalamos con un equipo profesional.",
          primaryCta: { label: "Ayúdame a preparar mi compra", href: "/productos" },
          secondaryCta: { label: "Solicitar material + instalación", href: "/contacto" },
          highlights: [
            { title: "Asesoramiento experto", text: "en materiales", icon: "leaf" },
            { title: "Comparativas", text: "y recomendaciones", icon: "layers" },
            { title: "Instalación profesional", text: "en Barcelona y Maresme", icon: "tools" },
            { title: "Proveedores de confianza", text: "seleccionados", icon: "shield" },
          ],
        },
        footerNote: "Imágenes conceptuales · precios simulados con IVA (alcance por confirmar) · no son ofertas.",
        seo: { title: "Wood Origen · Madera para exteriores", description: "Tarimas, pérgolas, vallas y revestimientos de madera con instalación profesional." },
      },
    },
  ],
  categories: [
    { id: "cat_tarimas", data: { slug: "tarimas", name: "Tarimas", description: "Madera natural, tratada y composite para terrazas, jardines y piscinas.", order: 1 } },
    { id: "cat_revestimientos", data: { slug: "revestimientos", name: "Revestimientos", description: "Fachadas y muros exteriores con carácter y durabilidad.", order: 2 } },
    { id: "cat_pergolas", data: { slug: "pergolas", name: "Pérgolas", description: "Estructuras a medida para tu exterior: autoportantes, adosadas o modulares.", order: 3 } },
    { id: "cat_vallas", data: { slug: "vallas-y-cerramientos", name: "Vallas y cerramientos", description: "Privacidad, diseño y delimitación con madera tratada.", order: 4 } },
    { id: "cat_celosias", data: { slug: "celosias", name: "Celosías", description: "Paneles decorativos con patrones reticulados y listones.", order: 5 } },
    { id: "cat_casetas", data: { slug: "casetas-de-jardin", name: "Casetas de jardín", description: "Almacenamiento y espacios funcionales para exterior.", order: 6 } },
    { id: "cat_entramado", data: { slug: "entramado-ligero", name: "Entramado ligero", description: "Muros, forjados y cubiertas constructivas.", order: 7 } },
    { id: "cat_estructural", data: { slug: "madera-estructural", name: "Madera estructural", description: "Vigas, pilares y laminada de alta resistencia.", order: 8 } },
    { id: "cat_accesorios", data: { slug: "accesorios", name: "Accesorios", description: "Tornillería, fijaciones y complementos técnicos.", order: 9 } },
    { id: "cat_proteccion", data: { slug: "proteccion-y-mantenimiento", name: "Protección y mantenimiento", description: "Aceites, lasures y productos de restauración.", order: 10 } },
  ],
  families: [
    { id: "fam_tarimas_naturales", data: { slug: "tarimas-madera-natural", name: "Madera natural", description: "Tarimas de maderas nobles y tropicales con durabilidad y carácter natural.", categoryId: "cat_tarimas", imageId: null, order: 1, seo: {} } },
    { id: "fam_tarimas_modificadas", data: { slug: "tarimas-madera-modificada", name: "Madera modificada", description: "Maderas termotratadas y acetiladas para durabilidad mejorada.", categoryId: "cat_tarimas", imageId: null, order: 2, seo: {} } },
    { id: "fam_tarimas_bamboo", data: { slug: "tarimas-bambu", name: "Bambú", description: "Tarimas de bambú: renovable, resistente y de carácter único.", categoryId: "cat_tarimas", imageId: null, order: 3, seo: {} } },
    { id: "fam_tarimas_composite", data: { slug: "tarimas-composite", name: "Composite", description: "Tarimas sin mantenimiento de materiales compuestos.", categoryId: "cat_tarimas", imageId: null, order: 4, seo: {} } },
    { id: "fam_revestimientos_naturales", data: { slug: "revestimientos-madera-natural", name: "Madera natural", description: "Revestimientos de maderas nobles y exóticas.", categoryId: "cat_revestimientos", imageId: null, order: 1, seo: {} } },
    { id: "fam_revestimientos_modificada", data: { slug: "revestimientos-madera-modificada", name: "Madera modificada", description: "Lamas termotratadas para muros y fachadas.", categoryId: "cat_revestimientos", imageId: null, order: 2, seo: {} } },
    { id: "fam_revestimientos_carbonizada", data: { slug: "revestimientos-carbonizada", name: "Madera carbonizada", description: "Acabado oscuro y resistente mediante carbonización.", categoryId: "cat_revestimientos", imageId: null, order: 3, seo: {} } },
    { id: "fam_revestimientos_bamboo", data: { slug: "revestimientos-bambu", name: "Bambú", description: "Revestimientos sostenibles de bambú laminado.", categoryId: "cat_revestimientos", imageId: null, order: 4, seo: {} } },
    { id: "fam_revestimientos_composite", data: { slug: "revestimientos-composite", name: "Composite", description: "Paneles compuestos sin mantenimiento.", categoryId: "cat_revestimientos", imageId: null, order: 5, seo: {} } },
    { id: "fam_pergolas_origen", data: { slug: "pergolas-origen", name: "Colección Origen", description: "Pérgolas autoportantes de diseño contemporáneo.", categoryId: "cat_pergolas", imageId: null, order: 1, seo: {} } },
    { id: "fam_pergolas_adosada", data: { slug: "pergolas-adosada", name: "Adosadas", description: "Pérgolas integradas en la vivienda.", categoryId: "cat_pergolas", imageId: null, order: 2, seo: {} } },
    { id: "fam_pergolas_modular", data: { slug: "pergolas-modular", name: "Modulares", description: "Pérgolas ampliables para grandes espacios.", categoryId: "cat_pergolas", imageId: null, order: 3, seo: {} } },
    { id: "fam_vallas_horizontales", data: { slug: "vallas-horizontales", name: "Lamas horizontales", description: "Vallas de lamas horizontales para privacidad moderna.", categoryId: "cat_vallas", imageId: null, order: 1, seo: {} } },
    { id: "fam_vallas_verticales", data: { slug: "vallas-verticales", name: "Lamas verticales", description: "Vallas de lamas verticales para estilo clásico.", categoryId: "cat_vallas", imageId: null, order: 2, seo: {} } },
    { id: "fam_vallas_ocultacion", data: { slug: "vallas-ocultacion", name: "Ocultación", description: "Pantallas de ocultación visual y acústica.", categoryId: "cat_vallas", imageId: null, order: 3, seo: {} } },
    { id: "fam_vallas_puertas", data: { slug: "vallas-puertas", name: "Puertas y portones", description: "Puertas de madera para vallas y cerramientos.", categoryId: "cat_vallas", imageId: null, order: 4, seo: {} } },
    { id: "fam_vallas_modulos", data: { slug: "vallas-modulos", name: "Módulos de madera", description: "Paneles modulares para construcción flexible.", categoryId: "cat_vallas", imageId: null, order: 5, seo: {} } },
    { id: "fam_celosias_verticales", data: { slug: "celosias-verticales", name: "Listones verticales", description: "Celosías con orientación vertical.", categoryId: "cat_celosias", imageId: null, order: 1, seo: {} } },
    { id: "fam_celosias_horizontales", data: { slug: "celosias-horizontales", name: "Listones horizontales", description: "Celosías con orientación horizontal.", categoryId: "cat_celosias", imageId: null, order: 2, seo: {} } },
    { id: "fam_celosias_reticuladas", data: { slug: "celosias-reticuladas", name: "Reticuladas", description: "Paneles con patrón reticulado decorativo.", categoryId: "cat_celosias", imageId: null, order: 3, seo: {} } },
    { id: "fam_celosias_decorativas", data: { slug: "celosias-decorativas", name: "Paneles decorativos", description: "Diseños personalizados y patrones especiales.", categoryId: "cat_celosias", imageId: null, order: 4, seo: {} } },
    { id: "fam_casetas_jardin", data: { slug: "casetas-jardin", name: "Casetas de jardín", description: "Almacenamientos pequeños y funcionales.", categoryId: "cat_casetas", imageId: null, order: 1, seo: {} } },
    { id: "fam_casetas_almacenamiento", data: { slug: "casetas-almacenamiento", name: "Almacenamiento", description: "Estructuras de mayor capacidad para herramientas.", categoryId: "cat_casetas", imageId: null, order: 2, seo: {} } },
    { id: "fam_casetas_estudios", data: { slug: "casetas-estudios-exterior", name: "Estudios exteriores", description: "Espacios de trabajo y oficinas en exterior.", categoryId: "cat_casetas", imageId: null, order: 3, seo: {} } },
    { id: "fam_casetas_medida", data: { slug: "casetas-medida", name: "A medida", description: "Diseño personalizado según necesidades.", categoryId: "cat_casetas", imageId: null, order: 4, seo: {} } },
    { id: "fam_entramado_muros", data: { slug: "entramado-muros", name: "Muros", description: "Sistemas constructivos para muros de madera.", categoryId: "cat_entramado", imageId: null, order: 1, seo: {} } },
    { id: "fam_entramado_forjados", data: { slug: "entramado-forjados", name: "Forjados", description: "Estructuras horizontales para pisos.", categoryId: "cat_entramado", imageId: null, order: 2, seo: {} } },
    { id: "fam_entramado_cubiertas", data: { slug: "entramado-cubiertas", name: "Cubiertas", description: "Sistemas de cubierta inclinada.", categoryId: "cat_entramado", imageId: null, order: 3, seo: {} } },
    { id: "fam_entramado_modulos", data: { slug: "entramado-modulos", name: "Módulos constructivos", description: "Componentes prefabricados combinables.", categoryId: "cat_entramado", imageId: null, order: 4, seo: {} } },
    { id: "fam_estructural_laminada", data: { slug: "estructural-laminada", name: "Madera laminada", description: "Vigas GL para grandes luces.", categoryId: "cat_estructural", imageId: null, order: 1, seo: {} } },
    { id: "fam_estructural_kvh", data: { slug: "estructural-kvh", name: "KVH", description: "Vigas KVH de precisión", categoryId: "cat_estructural", imageId: null, order: 2, seo: {} } },
    { id: "fam_estructural_maciza", data: { slug: "estructural-maciza", name: "Madera maciza clasificada", description: "Vigas de madera maciza con certificación.", categoryId: "cat_estructural", imageId: null, order: 3, seo: {} } },
    { id: "fam_estructural_duotrio", data: { slug: "estructural-duotrio", name: "Dúo y trío", description: "Vigas compuestas de múltiples piezas.", categoryId: "cat_estructural", imageId: null, order: 4, seo: {} } },
    { id: "fam_estructural_postes", data: { slug: "estructural-postes", name: "Postes", description: "Pilares y postes de madera.", categoryId: "cat_estructural", imageId: null, order: 5, seo: {} } },
    { id: "fam_estructural_listones", data: { slug: "estructural-listones", name: "Listones y rastreles", description: "Perfiles menores para revestimiento y subestructura.", categoryId: "cat_estructural", imageId: null, order: 6, seo: {} } },
    { id: "fam_accesorios_tornilleria", data: { slug: "accesorios-tornilleria", name: "Tornillería", description: "Tornillos y fijaciones especializadas.", categoryId: "cat_accesorios", imageId: null, order: 1, seo: {} } },
    { id: "fam_accesorios_fijaciones", data: { slug: "accesorios-fijaciones", name: "Fijaciones y clips", description: "Sistemas de sujeción invisible y visible.", categoryId: "cat_accesorios", imageId: null, order: 2, seo: {} } },
    { id: "fam_accesorios_anclajes", data: { slug: "accesorios-anclajes", name: "Anclajes y conectores", description: "Conectores para uniones estructurales.", categoryId: "cat_accesorios", imageId: null, order: 3, seo: {} } },
    { id: "fam_accesorios_cubiertas", data: { slug: "accesorios-cubiertas", name: "Cubiertas y membranas", description: "Protección impermeable y drenaje.", categoryId: "cat_accesorios", imageId: null, order: 4, seo: {} } },
    { id: "fam_accesorios_drenaje", data: { slug: "accesorios-drenaje", name: "Drenaje y cintas", description: "Sistemas de drenaje perimetral.", categoryId: "cat_accesorios", imageId: null, order: 5, seo: {} } },
    { id: "fam_proteccion_aceites", data: { slug: "proteccion-aceites", name: "Aceites", description: "Aceites naturales para madera exterior.", categoryId: "cat_proteccion", imageId: null, order: 1, seo: {} } },
    { id: "fam_proteccion_lasures", data: { slug: "proteccion-lasures", name: "Lasures", description: "Recubrimientos transparentes y coloreados.", categoryId: "cat_proteccion", imageId: null, order: 2, seo: {} } },
    { id: "fam_proteccion_limpiadores", data: { slug: "proteccion-limpiadores", name: "Limpiadores", description: "Productos para limpieza y preparación.", categoryId: "cat_proteccion", imageId: null, order: 3, seo: {} } },
    { id: "fam_proteccion_protectores", data: { slug: "proteccion-protectores", name: "Protectores", description: "Tratamientos preventivos antimohosyplagas.", categoryId: "cat_proteccion", imageId: null, order: 4, seo: {} } },
    { id: "fam_proteccion_restauracion", data: { slug: "proteccion-restauracion", name: "Restauración", description: "Productos para recuperación de madera envejecida.", categoryId: "cat_proteccion", imageId: null, order: 5, seo: {} } },
  ],
  products: [
    decking("prd_pino", "Pino autoclave", "Resistente y versátil, con tratamiento en autoclave para máxima durabilidad en exterior", "42.90", "Madera natural", [["Natural", "#d9b97a"], ["Miel", "#c9954d"], ["Oscuro", "#8a5a2b"]], ["2,40 m", "3,00 m", "4,00 m"], { mant: "Medio", uso: "Residencial" }, "21.00", {}, "fam_tarimas_naturales"),
    decking("prd_iroko", "Iroko", "Madera africana estable y duradera, con un tono dorado que envejece con elegancia", "96.00", "Madera natural", [["Natural", "#c9954d"], ["Miel", "#b27a3a"], ["Oscuro", "#7a4a22"]], ["2,10 m", "2,70 m", "3,60 m"], { mant: "Bajo", uso: "Residencial" }, "58.00", {}, "fam_tarimas_naturales"),
    decking("prd_ipe", "Ipé", "Una de las maderas más duras y resistentes del mundo, ideal para uso de alto rendimiento", "149.00", "Madera natural", [["Natural", "#8b5a2b"], ["Oscuro", "#5a3417"]], ["2,40 m", "3,00 m", "3,90 m"], { mant: "Bajo", uso: "Alto tránsito" }, "95.00", {}, "fam_tarimas_naturales"),
    decking("prd_cumaru", "Cumarú", "Madera tropical muy resistente, de gran estabilidad y atractivo tono marrón rojizo", "129.00", "Madera natural", [["Natural", "#a05f2c"], ["Oscuro", "#6e3a17"]], ["2,40 m", "3,00 m", "3,60 m"], { mant: "Bajo", uso: "Comercial" }, "80.00", {}, "fam_tarimas_naturales"),
    decking("prd_garapa", "Garapa", "Madera sudamericana estable y duradera, con un tono dorado natural y aspecto uniforme", "98.00", "Madera natural", [["Natural", "#dcb26b"], ["Miel", "#c68f3f"], ["Oscuro", "#8c5a24"]], ["2,40 m", "3,00 m", "3,60 m"], { mant: "Medio", uso: "Residencial" }, "60.00", {}, "fam_tarimas_naturales"),
    decking("prd_castano", "Castaño", "Madera noble y sostenible, con gran durabilidad y un carácter natural muy especial", null, "Madera natural", [["Natural", "#d8bf94"], ["Miel", "#b78a52"]], ["2,00 m", "3,00 m", "4,00 m"], { mant: "Alto", uso: "Residencial" }, "40.00", { featured: false }, "fam_tarimas_naturales"),
    decking("prd_pino_termo", "Pino termotratado", "Pino modificado por calor sin químicos, ecológico y duradero con carácter visual único", "35.50", "Madera modificada", [["Chocolate", "#5c3d28"], ["Ebano", "#3d2817"]], ["2,40 m", "3,00 m", "4,00 m"], { mant: "Medio", uso: "Residencial" }, "18.75", {}, "fam_tarimas_modificadas"),
    decking("prd_bambu_tech", "Bambú técnico", "Bambú engineered de alta densidad, estable, resistente y acabado premium", "78.00", "Bambú", [["Natural", "#b8a460"], ["Caramelo", "#a67f3a"]], ["2,10 m", "3,00 m"], { mant: "Bajo", uso: "Alto tránsito" }, "42.00", { featured: true }, "fam_tarimas_bambu"),
    decking("prd_composite_cap", "Composite encapsulado", "Madera-plástico con cápsula protectora, prácticamente sin mantenimiento y larga vida útil", "125.00", "Composite", [["Gris tormenta", "#6b7280"], ["Ebano", "#2d2d2d"], ["Caoba", "#7a4f3f"]], ["2,40 m", "3,00 m"], { mant: "Nulo", uso: "Alto tránsito" }, "68.00", {}, "fam_tarimas_composite"),
    pergola("prd_pergola_origen", "pergola-origen", "Origen", "Autoportante · contemporánea", "1690.00", "980.00"),
    pergola("prd_pergola_adosada", "pergola-adosada", "Adosada", "Integrada en la vivienda", "1390.00", "790.00"),
    pergola("prd_pergola_modular", "pergola-modular", "Modular", "Ampliable · grandes espacios", "2390.00", "1450.00"),
    simple("prd_valla_lamas", "cat_vallas", "valla-de-lamas", "Valla de lamas horizontales", "Privacidad y diseño con lamas de madera tratada"),
    simple("prd_revestimiento_termo", "cat_revestimientos", "revestimiento-termotratado", "Revestimiento termotratado", "Lamas termotratadas para fachadas y muros con carácter"),
    simple("prd_jardinera", "cat_jardineras", "jardinera-modular", "Jardinera modular", "Jardinera de madera a medida para huerto o ornamental"),
    simple("prd_viga", "cat_estructural", "viga-laminada", "Viga laminada", "Vigas y pilares de madera laminada para estructuras"),
  ],
  services: [
    {
      id: "srv_restauracion",
      data: {
        slug: "restauracion-de-madera",
        name: "Restauración de madera",
        summary: "Recuperación de superficies con evaluación previa, lijado y tratamiento compatible.",
        description: "Evaluamos el estado de tu terraza, vallado o pérgola y recuperamos su aspecto con lijado, aspiración y protección adecuada al material.",
        price: price("from", "39.00", "m2", { conditions: "Tarifa de diseño · restauración estándar" }),
        includes: ["Evaluación previa del estado de la madera", "Aspiración y preparación adecuadas al tratamiento", "Lijado y aplicación de tratamiento compatible"],
        notIncluded: ["No restaura por sí sola la resistencia estructural", "Reparaciones y sustituciones se valoran aparte"],
        addons: [
          { label: "Mantenimiento superficial", price: price("exact", "19.00", "m2") },
          { label: "Restauración intensiva", price: price("exact", "49.00", "m2") },
          { label: "Pequeña reparación", price: price("from", "99.00", "project") },
        ],
        estimator: { enabled: true, quantityLabel: "Superficie (m²)", minQuantity: 1, maxQuantity: 500, minimumAmount: "290.00", disclaimer: "Orientación, extras aparte. Sujeta a visita previa." },
        productIds: [],
        order: 1,
        seo: {},
        internal: { costPerUnit: "22.00", privateNotes: "Margen objetivo 40 %." },
      },
    },
    {
      id: "srv_instalacion",
      data: {
        slug: "instalacion-de-tarimas",
        name: "Instalación de tarimas",
        summary: "Montaje profesional de tarima exterior sobre rastreles, con remates y fijaciones ocultas.",
        description: "Instalamos tarima de madera natural o tratada con el sistema de fijación adecuado a cada material.",
        price: price("from", "45.00", "m2", { conditions: "Solo mano de obra; material aparte." }),
        includes: ["Replanteo y preparación del soporte", "Rastreles y fijaciones", "Remates y limpieza final"],
        notIncluded: ["El material de la tarima"],
        estimator: { enabled: true, quantityLabel: "Superficie (m²)", minQuantity: 1, maxQuantity: 400, minimumAmount: "450.00", disclaimer: "Solo mano de obra, orientativo." },
        productIds: ["prd_pino", "prd_iroko", "prd_ipe"],
        order: 2,
        seo: {},
      },
    },
    {
      id: "srv_pergolas",
      data: {
        slug: "montaje-de-pergolas",
        name: "Montaje de pérgolas",
        summary: "Diseño, fabricación y montaje de pérgolas a medida.",
        description: "Estudiamos tu espacio y proponemos la estructura que mejor se integra con tu vivienda.",
        price: price("on_request", null, "project"),
        includes: ["Estudio previo", "Fabricación a medida", "Montaje"],
        productIds: ["prd_pergola_origen", "prd_pergola_adosada", "prd_pergola_modular"],
        order: 3,
        seo: {},
      },
    },
  ],
  projects: [
    {
      id: "prj_taller",
      data: {
        slug: "taller-de-jardin",
        name: "Taller de jardín",
        summary: "Ejemplo conceptual de pequeño espacio de trabajo con revestimiento de madera y cubierta protegida.",
        conceptual: true,
        description: "Propuesta de espacio de trabajo exterior con cerramiento de madera y grandes cristaleras.",
        facts: [
          { label: "Superficie", value: "9 m² · ejemplo" },
          { label: "Uso", value: "Taller no residencial" },
          { label: "Sistema", value: "Estructura a definir" },
          { label: "Cubierta", value: "Impermeable a diseñar" },
          { label: "Alcance", value: "Estudio previo" },
        ],
        scope: ["Comprobar permisos y ubicación", "Definir estructura y envolvente", "Diseñar almacenamiento", "Estudiar montaje"],
        serviceIds: ["srv_pergolas"],
        productIds: ["prd_revestimiento_termo"],
        featured: true,
        seo: {},
        internal: { clientName: "Cliente demo", privateNotes: "No publicar nombre." },
      },
    },
    {
      id: "prj_terraza",
      data: {
        slug: "terraza-con-pergola",
        name: "Terraza con pérgola",
        summary: "Terraza de tarima de ipé con pérgola autoportante de pino laminado.",
        conceptual: true,
        facts: [{ label: "Superficie", value: "35 m² · ejemplo" }, { label: "Materiales", value: "Ipé y pino laminado" }],
        scope: ["Tarima de alto rendimiento", "Pérgola autoportante"],
        serviceIds: ["srv_instalacion", "srv_pergolas"],
        productIds: ["prd_ipe", "prd_pergola_origen"],
        featured: true,
        seo: {},
      },
    },
    {
      id: "prj_vallado",
      data: {
        slug: "vallado-de-jardin",
        name: "Vallado de jardín",
        summary: "Vallado de lamas horizontales para ganar privacidad sin renunciar a la luz.",
        conceptual: true,
        facts: [{ label: "Longitud", value: "18 ml · ejemplo" }],
        scope: ["Replanteo", "Montaje de postes y lamas"],
        serviceIds: [],
        productIds: ["prd_valla_lamas"],
        seo: {},
      },
    },
  ],
  faqs: [
    { id: "faq_1", data: { question: "¿Qué madera es más duradera para exterior?", answer: "Las maderas tropicales como el ipé o el cumarú ofrecen la mayor durabilidad. El pino autoclave es una alternativa económica con buen rendimiento si se mantiene.", group: "Materiales", order: 1, featured: true } },
    { id: "faq_2", data: { question: "¿Cuál requiere menos mantenimiento?", answer: "Ipé, iroko y cumarú requieren poco mantenimiento. El pino y el castaño agradecen un tratamiento periódico.", group: "Materiales", order: 2, featured: true } },
    { id: "faq_3", data: { question: "¿Instaláis en toda Cataluña?", answer: "Trabajamos principalmente en Barcelona y el Maresme. Consúltanos para otras zonas.", group: "Servicio", order: 3, featured: true } },
    { id: "faq_4", data: { question: "¿Los precios de la web son definitivos?", answer: "No. Son precios orientativos con IVA y el alcance se confirma tras el estudio previo. No constituyen una oferta.", group: "Precios", order: 4, featured: false } },
    { id: "faq_5", data: { question: "¿Puedo pedir una muestra?", answer: "Sí. Desde la ficha de cada tarima puedes solicitar una muestra de la variante que te interese.", group: "Servicio", order: 5, featured: false } },
  ],
  pages: [
    { id: "pag_sobre", data: { slug: "sobre-nosotros", title: "Sobre Wood Origen", intro: "Carpintería especializada en madera para exteriores.", sections: [{ heading: "Quiénes somos", body: "Somos un equipo de carpinteros y asesores especializados en madera para exteriores. Te ayudamos a elegir el material, gestionamos la compra y lo instalamos." }, { heading: "Cómo trabajamos", body: "Estudio previo, propuesta, suministro e instalación. Sin sorpresas y con alcance claro." }], seo: {} } },
    { id: "pag_privacidad", data: { slug: "politica-de-privacidad", title: "Política de privacidad", intro: "Cómo tratamos tus datos.", sections: [{ heading: "Responsable", body: "Wood Origen. Usamos tus datos únicamente para responder a tu solicitud." }, { heading: "Derechos", body: "Puedes ejercer tus derechos de acceso, rectificación y supresión escribiendo a hola@woodorigen.example." }], seo: {} } },
  ],
};

/** Carga los datos mock solo si el repositorio está vacío. Para quitar los mocks: borrar la carpeta `mock/` (ver docs/PRISMA.md). */
export async function seedMockContent(repo: ContentRepository, now: () => string = () => new Date().toISOString()) {
  if (!(await repo.isEmpty())) return;
  const at = now();
  for (const key of Object.keys(SEED) as CollectionKey[]) {
    for (const item of SEED[key]) {
      const data = COLLECTIONS[key].schema.parse(item.data);
      const record: ContentRecord = {
        id: item.id,
        collection: key,
        revision: 1,
        status: "published",
        draft: data,
        published: structuredClone(data),
        publishedRevision: 1,
        publishedVersion: 1,
        publishedAt: at,
        slugHistory: [],
        createdAt: at,
        updatedAt: at,
      };
      await repo.update(key, item.id, () => record);
    }
  }
}
