import { PRICE_MAX } from "./listing";

export const LISTING_SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;

export type ListingSort = (typeof LISTING_SORTS)[number]["value"];

const SORT_VALUES = new Set<string>(LISTING_SORTS.map((option) => option.value));
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

export function parseListingSort(raw: string | undefined): ListingSort {
  const value = raw?.trim() ?? "";
  return SORT_VALUES.has(value) ? (value as ListingSort) : "newest";
}

export function parsePriceParam(raw: string | undefined): number | null {
  const value = raw?.trim() ?? "";
  if (!value || !PRICE_PATTERN.test(value)) return null;
  const price = Number(value);
  if (!Number.isFinite(price) || price < 0 || price > PRICE_MAX) return null;
  return price;
}
