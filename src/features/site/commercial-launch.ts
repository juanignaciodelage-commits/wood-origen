import type { PublicCategory } from "@/core/application/public/dto";
import { isPublicLaunchCategory } from "@/core/application/public/launch-policy";

export interface CommercialLaunchSection {
  key: "tarimas" | "revestimientos" | "vallas-celosias" | "pergolas";
  title: string;
  description: string;
  href: string;
  category: PublicCategory;
  categoryIds: string[];
  productCount: number;
}

export interface NavigationLink {
  label: string;
  href: string;
}

const sectionDefinitions = [
  { key: "tarimas", categoryIds: ["cat_tarimas"] },
  { key: "revestimientos", categoryIds: ["cat_revestimientos"] },
  { key: "vallas-celosias", categoryIds: ["cat_vallas", "cat_celosias"] },
  { key: "pergolas", categoryIds: ["cat_pergolas"] },
] as const;

const categoryAliases = new Set([
  "/tarimas",
  "/revestimientos",
  "/vallas",
  "/cerramientos",
  "/celosias",
  "/pergolas",
]);

export function getCommercialLaunchSections(
  categories: readonly PublicCategory[],
): CommercialLaunchSection[] {
  const byId = new Map(
    categories
      .filter((category) => isPublicLaunchCategory(category.id))
      .map((category) => [category.id, category]),
  );

  return sectionDefinitions.flatMap((definition) => {
    const members = definition.categoryIds
      .map((id) => byId.get(id))
      .filter((category): category is PublicCategory => category !== undefined);
    const category = members[0];
    if (!category) return [];

    const href =
      definition.key === "vallas-celosias"
        ? byId.has("cat_vallas")
          ? "/vallas"
          : "/celosias"
        : definition.key === "pergolas"
          ? "/pergolas"
          : `/categorias/${category.slug}`;

    return [{
      key: definition.key,
      title: definition.key === "vallas-celosias" ? "Vallas, cerramientos y celosías" : category.name,
      description: members.map((member) => member.description).filter(Boolean).join(" "),
      href,
      category,
      categoryIds: members.map((member) => member.id),
      productCount: members.reduce((total, member) => total + member.productCount, 0),
    }];
  });
}

function isCategoryNavigationHref(href: string): boolean {
  const path = href.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  return (
    path === "/productos" ||
    path === "/categorias" ||
    path.startsWith("/categorias/") ||
    categoryAliases.has(path)
  );
}

export function getCommercialFooterLinks(
  categories: readonly PublicCategory[],
  configuredLinks: readonly NavigationLink[],
): NavigationLink[] {
  const links = [
    ...getCommercialLaunchSections(categories).map(({ title, href }) => ({ label: title, href })),
    { label: "Mantenimiento", href: "/mantenimiento" },
    ...configuredLinks.filter((link) => !isCategoryNavigationHref(link.href)),
  ];
  const seen = new Set<string>();
  return links.filter((link) => {
    if (seen.has(link.href)) return false;
    seen.add(link.href);
    return true;
  });
}
