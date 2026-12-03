import type { ContentRecord, CollectionKey } from "../../domain/content/collections";
import type {
  CategoryData,
  CompanyData,
  FamilyData,
  FaqData,
  PageData,
  ProductData,
  ProjectData,
  ServiceData,
} from "../../domain/content/entities";
import type { MediaAsset } from "../../domain/media";
import { isPriced, toCents, fromCents, formatMoney, PRICE_UNIT_LABEL } from "../../domain/shared/price";
import type { EstimateResult } from "../../domain/requests";
import { AppError, notFound, validation } from "../../domain/shared/errors";
import type { Seo } from "../../domain/shared/seo";
import type {
  Facet,
  PublicCategory,
  PublicCategoryRef,
  PublicCompany,
  PublicFamily,
  PublicFaq,
  PublicImage,
  PublicPage,
  PublicProduct,
  PublicProductSummary,
  PublicProject,
  PublicProjectRef,
  PublicSeo,
  PublicService,
  PublicServiceRef,
  ProductListResult,
  ProductQuery,
  Resolved,
} from "./dto";

export interface Pub<T> {
  id: string;
  data: T;
  version: number;
  publishedAt: string | null;
}

export type RecordsByCollection = Record<CollectionKey, ContentRecord[]>;

/**
 * Proyección pública del catálogo interno. Solo lee `record.published` (nunca
 * `draft`) y construye los DTO campo a campo con una lista explícita.
 */
export class PublicCatalog {
  private readonly pub = {} as { [K in CollectionKey]: Pub<any>[] };

  constructor(
    private readonly records: RecordsByCollection,
    private readonly media: Map<string, MediaAsset>,
  ) {
    for (const key of Object.keys(records) as CollectionKey[]) {
      this.pub[key] = records[key]
        .filter((r) => r.status === "published" && r.published !== null)
        .map((r) => ({ id: r.id, data: r.published, version: r.publishedVersion, publishedAt: r.publishedAt }));
    }
  }

  /* ───────── utilidades ───────── */

  image(id: string | null | undefined, fallbackAlt = ""): PublicImage | null {
    if (!id) return null;
    const asset = this.media.get(id);
    if (!asset) return null;
    return { url: `/media/${asset.id}`, alt: asset.alt || fallbackAlt };
  }

  private images(ids: string[], alt: string): PublicImage[] {
    return ids.map((id) => this.image(id, alt)).filter((i): i is PublicImage => !!i);
  }

  seo(seo: Seo, fallbackTitle: string, fallbackDescription: string): PublicSeo {
    return {
      title: seo.title || fallbackTitle,
      description: seo.description || fallbackDescription.slice(0, 200),
      canonical: seo.canonical || null,
      indexable: seo.indexable,
      ogImage: this.image(seo.ogImageId, fallbackTitle),
    };
  }

  private get<T>(key: CollectionKey, id: string): Pub<T> | undefined {
    return (this.pub[key] as Pub<T>[]).find((p) => p.id === id);
  }

  /**
   * Resuelve por id o slug (vigente o anterior). Contenido retirado → 410,
   * contenido inexistente → 404.
   */
  private resolve<T extends { slug: string }>(key: CollectionKey, idOrSlug: string): Resolved<Pub<T>> {
    const live = this.pub[key] as Pub<T>[];
    const bySlug = live.find((p) => p.data.slug === idOrSlug);
    if (bySlug) return { item: bySlug, matchedBy: "slug" };
    const byId = live.find((p) => p.id === idOrSlug);
    if (byId) return { item: byId, matchedBy: "id" };
    const byOld = this.records[key].find((r) => r.status === "published" && r.slugHistory.includes(idOrSlug));
    if (byOld) {
      const found = live.find((p) => p.id === byOld.id)!;
      return { item: found, matchedBy: "previous-slug" };
    }
    const retired = this.records[key].find(
      (r) =>
        r.publishedVersion > 0 &&
        r.status !== "published" &&
        (r.id === idOrSlug || r.slugHistory.includes(idOrSlug) || (r.draft as { slug?: string }).slug === idOrSlug),
    );
    if (retired) throw new AppError("gone", "Este contenido ya no está disponible");
    throw notFound("Contenido");
  }

  /* ───────── referencias ───────── */

  private categoryRef(id: string): PublicCategoryRef | null {
    const c = this.get<CategoryData>("categories", id);
    return c ? { id: c.id, slug: c.data.slug, name: c.data.name } : null;
  }

  private serviceRef(p: Pub<ServiceData>): PublicServiceRef {
    return {
      id: p.id,
      slug: p.data.slug,
      name: p.data.name,
      summary: p.data.summary,
      image: this.image(p.data.heroImageId, p.data.name),
      price: p.data.price,
    };
  }

  private projectRef(p: Pub<ProjectData>): PublicProjectRef {
    return {
      id: p.id,
      slug: p.data.slug,
      name: p.data.name,
      summary: p.data.summary,
      conceptual: p.data.conceptual,
      image: this.image(p.data.heroImageId, p.data.name),
    };
  }

  /* ───────── productos ───────── */

  private authorizedVariants(p: ProductData) {
    return p.variants.filter((v) => v.published);
  }

  private productSummary(p: Pub<ProductData>): PublicProductSummary {
    const variants = this.authorizedVariants(p.data);
    const colors = [...new Set(variants.map((v) => v.colorHex).filter(Boolean))];
    const lengths = [...new Set(variants.flatMap((v) => v.lengths))];
    return {
      id: p.id,
      slug: p.data.slug,
      name: p.data.name,
      tagline: p.data.tagline,
      badge: p.data.badge,
      category: this.categoryRef(p.data.categoryId),
      image: this.image(p.data.heroImageId, p.data.name),
      price: p.data.price,
      availability: p.data.availability,
      colors,
      lengths,
      variantCount: variants.length,
      featured: p.data.featured,
    };
  }

  private productFull(p: Pub<ProductData>): PublicProduct {
    const d = p.data;
    return {
      ...this.productSummary(p),
      description: d.description,
      applications: d.applications,
      specs: d.specs,
      gallery: this.images(d.galleryIds, d.name),
      variants: this.authorizedVariants(d).map((v) => ({
        id: v.id,
        name: v.name,
        attributes: v.attributes,
        lengths: v.lengths,
        colorHex: v.colorHex,
        availability: v.availability,
        price: v.price,
        image: this.image(v.imageId, `${d.name} ${v.name}`),
      })),
      contractModes: d.contractModes,
      canRequestQuote: d.enabledForQuoting,
      services: d.serviceIds
        .map((id) => this.get<ServiceData>("services", id))
        .filter((s): s is Pub<ServiceData> => !!s)
        .map((s) => this.serviceRef(s)),
      projects: (this.pub.projects as Pub<ProjectData>[])
        .filter((pr) => pr.data.productIds.includes(p.id))
        .map((pr) => this.projectRef(pr)),
      seo: this.seo(d.seo, d.name, d.tagline || d.description),
      publishedVersion: p.version,
      publishedAt: p.publishedAt,
    };
  }

  /** Un producto solo es visible si su categoría también está publicada. */
  private visibleProducts(): Pub<ProductData>[] {
    return (this.pub.products as Pub<ProductData>[]).filter((p) => !!this.get("categories", p.data.categoryId));
  }

  listProducts(query: ProductQuery = {}): ProductListResult {
    const page = Math.max(1, query.page ?? 1);
    const pageSize = Math.min(48, Math.max(1, query.pageSize ?? 12));
    const sort = query.sort ?? "relevance";

    let scope = this.visibleProducts();
    if (query.category) {
      const cat = this.resolveCategoryId(query.category);
      scope = cat ? scope.filter((p) => p.data.categoryId === cat) : [];
    }
    if (query.family) {
      const fam = this.resolveFamilyId(query.family);
      scope = fam ? scope.filter((p) => p.data.familyId === fam) : [];
    }
    if (query.q?.trim()) {
      const q = normalize(query.q);
      scope = scope.filter((p) =>
        normalize([p.data.name, p.data.tagline, ...p.data.applications].join(" ")).includes(q),
      );
    }

    const facets = this.facets(scope);

    const attrs = Object.entries(query.attrs ?? {}).filter(([, v]) => v.length > 0);
    const filtered = attrs.length
      ? scope.filter((p) =>
          attrs.every(([label, values]) =>
            this.authorizedVariants(p.data).some((v) =>
              v.attributes.some((a) => a.label === label && values.includes(a.value)),
            ),
          ),
        )
      : scope;

    const sorted = [...filtered].sort((a, b) => compareProducts(a, b, sort));
    const total = sorted.length;
    const items = sorted.slice((page - 1) * pageSize, page * pageSize).map((p) => this.productSummary(p));
    return { items, meta: { total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) }, facets, sort };
  }

  private facets(products: Pub<ProductData>[]): Facet[] {
    const map = new Map<string, Map<string, number>>();
    for (const p of products) {
      const seen = new Set<string>();
      for (const v of this.authorizedVariants(p.data)) {
        for (const a of v.attributes) {
          const key = `${a.label}\u0000${a.value}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const values = map.get(a.label) ?? new Map<string, number>();
          values.set(a.value, (values.get(a.value) ?? 0) + 1);
          map.set(a.label, values);
        }
      }
    }
    return [...map.entries()]
      .map(([label, values]) => ({
        label,
        values: [...values.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => a.value.localeCompare(b.value, "es")),
      }))
      .filter((f) => f.values.length > 1);
  }

  private resolveCategoryId(idOrSlug: string): string | null {
    const cats = this.pub.categories as Pub<CategoryData>[];
    return cats.find((c) => c.id === idOrSlug || c.data.slug === idOrSlug)?.id ?? null;
  }

  private resolveFamilyId(idOrSlug: string): string | null {
    const fams = this.pub.families as Pub<FamilyData>[];
    return fams.find((f) => f.id === idOrSlug || f.data.slug === idOrSlug)?.id ?? null;
  }

  getProduct(idOrSlug: string): Resolved<PublicProduct> {
    const r = this.resolve<ProductData>("products", idOrSlug);
    if (!this.get("categories", r.item.data.categoryId)) throw new AppError("gone", "Este contenido ya no está disponible");
    return { item: this.productFull(r.item), matchedBy: r.matchedBy };
  }

  /* ───────── categorías ───────── */

  listCategories(): PublicCategory[] {
    return (this.pub.categories as Pub<CategoryData>[])
      .slice()
      .sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, "es"))
      .map((c) => this.category(c));
  }

  private category(c: Pub<CategoryData>): PublicCategory {
    return {
      id: c.id,
      slug: c.data.slug,
      name: c.data.name,
      description: c.data.description,
      image: this.image(c.data.imageId, c.data.name),
      productCount: this.visibleProducts().filter((p) => p.data.categoryId === c.id).length,
      seo: this.seo(c.data.seo, c.data.name, c.data.description),
    };
  }

  getCategory(idOrSlug: string): Resolved<PublicCategory> {
    const r = this.resolve<CategoryData>("categories", idOrSlug);
    return { item: this.category(r.item), matchedBy: r.matchedBy };
  }

  /* ───────── familias ───────── */

  private visibleFamilies(): Pub<FamilyData>[] {
    return this.pub.families as Pub<FamilyData>[];
  }

  listFamilies(): PublicFamily[] {
    return this.visibleFamilies()
      .slice()
      .sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, "es"))
      .map((f) => this.family(f));
  }

  listFamiliesByCategory(categoryId: string): PublicFamily[] {
    return this.visibleFamilies()
      .filter((f) => f.data.categoryId === categoryId)
      .slice()
      .sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, "es"))
      .map((f) => this.family(f));
  }

  private family(f: Pub<FamilyData>): PublicFamily {
    return {
      id: f.id,
      slug: f.data.slug,
      name: f.data.name,
      description: f.data.description,
      categoryId: f.data.categoryId,
      image: this.image(f.data.imageId, f.data.name),
      order: f.data.order,
      seo: this.seo(f.data.seo, f.data.name, f.data.description),
    };
  }

  getFamily(idOrSlug: string): Resolved<PublicFamily> {
    const r = this.resolve<FamilyData>("families", idOrSlug);
    return { item: this.family(r.item), matchedBy: r.matchedBy };
  }

  /* ───────── servicios ───────── */

  listServices(): PublicServiceRef[] {
    return (this.pub.services as Pub<ServiceData>[])
      .slice()
      .sort((a, b) => a.data.order - b.data.order)
      .map((s) => this.serviceRef(s));
  }

  getService(idOrSlug: string): Resolved<PublicService> {
    const r = this.resolve<ServiceData>("services", idOrSlug);
    const s = r.item;
    const d = s.data;
    return {
      matchedBy: r.matchedBy,
      item: {
        ...this.serviceRef(s),
        description: d.description,
        gallery: this.images(d.galleryIds, d.name),
        includes: d.includes,
        notIncluded: d.notIncluded,
        addons: d.addons,
        estimator:
          d.estimator.enabled && isPriced(d.price)
            ? {
                quantityLabel: d.estimator.quantityLabel,
                minQuantity: d.estimator.minQuantity,
                maxQuantity: d.estimator.maxQuantity,
                minimumAmount: d.estimator.minimumAmount,
                disclaimer: d.estimator.disclaimer,
              }
            : null,
        products: d.productIds
          .map((id) => this.visibleProducts().find((p) => p.id === id))
          .filter((p): p is Pub<ProductData> => !!p)
          .map((p) => this.productSummary(p)),
        projects: (this.pub.projects as Pub<ProjectData>[])
          .filter((pr) => pr.data.serviceIds.includes(s.id))
          .map((pr) => this.projectRef(pr)),
        seo: this.seo(d.seo, d.name, d.summary),
        publishedVersion: s.version,
      },
    };
  }

  /** Calcula la estimación en el backend a partir del precio público vigente. */
  estimate(serviceIdOrSlug: string, quantity: number): EstimateResult {
    const { item } = this.resolve<ServiceData>("services", serviceIdOrSlug);
    const d = item.data;
    if (!d.estimator.enabled) throw validation("Este servicio no dispone de estimación");
    if (!Number.isFinite(quantity) || quantity < d.estimator.minQuantity || quantity > d.estimator.maxQuantity) {
      throw validation(`La cantidad debe estar entre ${d.estimator.minQuantity} y ${d.estimator.maxQuantity}`);
    }
    const unit = PRICE_UNIT_LABEL[d.price.unit];
    const base = {
      serviceId: item.id,
      quantity,
      unit,
      currency: "EUR" as const,
      indicative: true as const,
      disclaimer: d.estimator.disclaimer,
      priceVersion: item.version,
      taxIncluded: d.price.taxIncluded,
    };
    if (!isPriced(d.price)) {
      return { ...base, amount: null, requiresQuote: true, appliedMinimum: false, summary: "Requiere presupuesto" };
    }
    // Aritmética entera: céntimos × centésimas de unidad.
    const hundredths = Math.round(quantity * 100);
    let cents = Math.round((toCents(d.price.amount!) * hundredths) / 100);
    let appliedMinimum = false;
    if (d.estimator.minimumAmount && cents < toCents(d.estimator.minimumAmount)) {
      cents = toCents(d.estimator.minimumAmount);
      appliedMinimum = true;
    }
    const amount = fromCents(cents);
    const qty = new Intl.NumberFormat("es-ES").format(quantity);
    const summary = appliedMinimum
      ? `${qty} ${unit} · mínimo aplicado: ${formatMoney(amount)}`
      : `${qty} ${unit} × ${formatMoney(d.price.amount!)} = ${formatMoney(amount)}`;
    return { ...base, amount, requiresQuote: false, appliedMinimum, summary };
  }

  /* ───────── proyectos ───────── */

  listProjects(): PublicProjectRef[] {
    return (this.pub.projects as Pub<ProjectData>[]).map((p) => this.projectRef(p));
  }

  getProject(idOrSlug: string): Resolved<PublicProject> {
    const r = this.resolve<ProjectData>("projects", idOrSlug);
    const p = r.item;
    const d = p.data;
    return {
      matchedBy: r.matchedBy,
      item: {
        ...this.projectRef(p),
        description: d.description,
        gallery: this.images(d.galleryIds, d.name),
        facts: d.facts,
        scope: d.scope,
        services: d.serviceIds
          .map((id) => this.get<ServiceData>("services", id))
          .filter((s): s is Pub<ServiceData> => !!s)
          .map((s) => this.serviceRef(s)),
        products: d.productIds
          .map((id) => this.visibleProducts().find((x) => x.id === id))
          .filter((x): x is Pub<ProductData> => !!x)
          .map((x) => this.productSummary(x)),
        seo: this.seo(d.seo, d.name, d.summary),
      },
    };
  }

  /* ───────── contenido ───────── */

  listFaqs(opts: { featured?: boolean } = {}): PublicFaq[] {
    return (this.pub.faqs as Pub<FaqData>[])
      .filter((f) => !opts.featured || f.data.featured)
      .sort((a, b) => a.data.order - b.data.order)
      .map((f) => ({ id: f.id, question: f.data.question, answer: f.data.answer, group: f.data.group }));
  }

  getPage(idOrSlug: string): Resolved<PublicPage> {
    const r = this.resolve<PageData>("pages", idOrSlug);
    const d = r.item.data;
    return {
      matchedBy: r.matchedBy,
      item: {
        id: r.item.id,
        slug: d.slug,
        title: d.title,
        intro: d.intro,
        sections: d.sections.map((s) => ({ heading: s.heading, body: s.body, image: this.image(s.imageId, s.heading) })),
        seo: this.seo(d.seo, d.title, d.intro),
      },
    };
  }

  listPages(): { slug: string; title: string }[] {
    return (this.pub.pages as Pub<PageData>[]).map((p) => ({ slug: p.data.slug, title: p.data.title }));
  }

  getCompany(): PublicCompany | null {
    const c = (this.pub.company as Pub<CompanyData>[])[0];
    if (!c) return null;
    const d = c.data;
    return {
      name: d.name,
      tagline: d.tagline,
      description: d.description,
      logo: this.image(d.logoId, d.name),
      email: d.email,
      phone: d.phone,
      whatsapp: d.whatsapp,
      address: d.address,
      hours: d.hours,
      serviceAreas: d.serviceAreas,
      navigation: d.navigation,
      headerCta: d.headerCta,
      hero: {
        eyebrow: d.hero.eyebrow,
        title: d.hero.title,
        subtitle: d.hero.subtitle,
        primaryCta: d.hero.primaryCta,
        secondaryCta: d.hero.secondaryCta,
        image: this.image(d.hero.imageId, d.hero.title),
        highlights: d.hero.highlights,
      },
      footerNote: d.footerNote,
      seo: this.seo(d.seo, d.name, d.description),
    };
  }

  featuredProducts(limit = 6): PublicProductSummary[] {
    return this.listProducts({ sort: "relevance", pageSize: limit }).items;
  }

  featuredProjects(limit = 3): PublicProjectRef[] {
    return (this.pub.projects as Pub<ProjectData>[])
      .slice()
      .sort((a, b) => Number(b.data.featured) - Number(a.data.featured))
      .slice(0, limit)
      .map((p) => this.projectRef(p));
  }

  /** Entradas del sitemap: solo contenido público e indexable. */
  sitemapEntries(): { path: string; lastModified: string | null }[] {
    const out: { path: string; lastModified: string | null }[] = [{ path: "/", lastModified: null }];
    const add = <T extends { slug: string; seo: Seo }>(key: CollectionKey, base: string, filter?: (p: Pub<T>) => boolean) => {
      for (const p of this.pub[key] as Pub<T>[]) {
        if (!p.data.seo.indexable || (filter && !filter(p))) continue;
        out.push({ path: `${base}/${p.data.slug}`, lastModified: p.publishedAt });
      }
    };
    add<CategoryData>("categories", "/categorias");
    add<ProductData>("products", "/productos", (p) => !!this.get("categories", p.data.categoryId));
    add<ServiceData>("services", "/servicios");
    add<ProjectData>("projects", "/proyectos");
    add<PageData>("pages", "/p");
    out.push({ path: "/productos", lastModified: null }, { path: "/servicios", lastModified: null }, { path: "/proyectos", lastModified: null });
    out.push({ path: "/preguntas-frecuentes", lastModified: null }, { path: "/contacto", lastModified: null });
    return out;
  }

  /** Para validar solicitudes: versión publicada vigente del producto/variante/servicio. */
  requestContext(ids: { productId?: string | null; variantId?: string | null; serviceId?: string | null }) {
    const context: { productName?: string; variantName?: string; serviceName?: string; publishedVersions: Record<string, number> } = {
      publishedVersions: {},
    };
    let product: Pub<ProductData> | undefined;
    if (ids.productId) {
      product = this.visibleProducts().find((p) => p.id === ids.productId);
      if (!product) throw validation("El producto indicado no está disponible");
      if (!product.data.enabledForQuoting) throw validation("Este producto no admite solicitudes");
      context.productName = product.data.name;
      context.publishedVersions[product.id] = product.version;
    }
    if (ids.variantId) {
      if (!product) throw validation("Indica el producto de la variante");
      const variant = this.authorizedVariants(product.data).find((v) => v.id === ids.variantId);
      if (!variant) throw validation("La variante indicada no está disponible");
      context.variantName = variant.name;
    }
    if (ids.serviceId) {
      const service = this.get<ServiceData>("services", ids.serviceId);
      if (!service) throw validation("El servicio indicado no está disponible");
      context.serviceName = service.data.name;
      context.publishedVersions[service.id] = service.version;
    }
    return context;
  }

  /** Para APIs: retorna todos los productos visibles con sus datos brutos */
  allProducts(): (Pub<ProductData> & { familyId?: string | null })[] {
    return this.visibleProducts().map((p) => ({
      ...p,
      familyId: p.data.familyId,
    }));
  }

  /** Para APIs: retorna todas las familias visibles con sus datos brutos */
  allFamilies(): (Pub<FamilyData> & { categoryId: string })[] {
    return this.visibleFamilies().map((f) => ({
      ...f,
      categoryId: f.data.categoryId,
    }));
  }
}

function normalize(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function priceKey(p: Pub<ProductData>): number | null {
  return isPriced(p.data.price) ? toCents(p.data.price.amount!) : null;
}

function compareProducts(a: Pub<ProductData>, b: Pub<ProductData>, sort: string): number {
  if (sort === "name") return a.data.name.localeCompare(b.data.name, "es");
  if (sort === "price_asc" || sort === "price_desc") {
    const pa = priceKey(a);
    const pb = priceKey(b);
    if (pa === null && pb === null) return 0;
    if (pa === null) return 1; // sin precio siempre al final
    if (pb === null) return -1;
    return sort === "price_asc" ? pa - pb : pb - pa;
  }
  return Number(b.data.featured) - Number(a.data.featured) || a.data.name.localeCompare(b.data.name, "es");
}
