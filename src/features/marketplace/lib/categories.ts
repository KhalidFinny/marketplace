export const CATEGORIES = [
  "Vehicles",
  "Property Rentals",
  "Apparel",
  "Classifieds",
  "Electronics",
  "Entertainment",
  "Family",
  "Free Stuff",
  "Garden & Outdoor",
  "Hobbies",
  "Home Goods",
  "Home Improvement",
  "Home Sales",
  "Musical Instruments",
  "Office Supplies",
  "Pet Supplies",
  "Sporting Goods",
  "Toys & Games",
  "Buy and sell groups",
] as const;

export type Category = (typeof CATEGORIES)[number];

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

export function categoryToSlug(category: Category): string {
  return category
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const SLUG_TO_CATEGORY = new Map<string, Category>(
  CATEGORIES.map((category) => [categoryToSlug(category), category]),
);

export function slugToCategory(slug: string | undefined): Category | null {
  if (!slug) return null;
  return SLUG_TO_CATEGORY.get(slug.trim().toLowerCase()) ?? null;
}

export function browseHref(options: {
  categorySlug?: string | null;
  query?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  location?: string | null;
  sort?: string | null;
}): string {
  const params = new URLSearchParams();
  if (options.categorySlug) params.set("category", options.categorySlug);
  const query = options.query?.trim();
  if (query) params.set("q", query);
  if (options.minPrice != null) params.set("min", String(options.minPrice));
  if (options.maxPrice != null) params.set("max", String(options.maxPrice));
  const location = options.location?.trim();
  if (location) params.set("location", location);
  if (options.sort && options.sort !== "newest") params.set("sort", options.sort);
  const search = params.toString();
  return search ? `/?${search}` : "/";
}
