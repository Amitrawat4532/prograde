import { courseMeta, courses, lutBundle, lutPacks, type Still } from "./content";

/** Everything that can be bought, keyed by id (= public.products.id). Display only — the server sets real prices. */
export type CatalogItem = {
  id: string;
  name: string;
  kind: "lut" | "bundle" | "course";
  price: number;
  compareAt?: number;
  image: Still;
  href: string;
  meta: string;
  includes: string[];
};

const items: CatalogItem[] = [
  ...lutPacks.map((p) => ({
    id: p.slug,
    name: `${p.name} LUT pack`,
    kind: "lut" as const,
    price: p.price,
    compareAt: p.compareAt,
    image: p.image,
    href: `/luts/${p.slug}`,
    meta: `${p.count} LUTs · .cube`,
    includes: [],
  })),
  {
    id: lutBundle.slug,
    name: lutBundle.name,
    kind: "bundle",
    price: lutBundle.price,
    compareAt: lutBundle.compareAt,
    image: lutPacks[0].image,
    href: "/#luts",
    meta: `All ${lutBundle.count} LUTs`,
    includes: lutPacks.map((p) => p.slug),
  },
  // Courses without a published fee take enquiries instead of checkout.
  ...courses.flatMap((c) => (c.price === undefined ? [] : [c])).map((c) => ({
    id: c.slug,
    name: c.title,
    kind: "course" as const,
    price: c.price as number,
    compareAt: c.compareAt,
    image: c.image,
    href: `/courses/${c.slug}`,
    meta: courseMeta(c),
    includes: [],
  })),
];

export const catalog: Record<string, CatalogItem> = Object.fromEntries(items.map((i) => [i.id, i]));
export const BUNDLE_ID = lutBundle.slug;
