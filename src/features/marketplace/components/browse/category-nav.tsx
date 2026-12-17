import { Search, TrendingUp } from "lucide-react";
import Link from "next/link";
import { browseHref, CATEGORIES, categoryToSlug } from "@/features/marketplace/lib/categories";
import type { ListingSort } from "@/features/marketplace/lib/filters";
import { cn } from "@/shared/lib/utils";
import { CategoryIcon } from "./category-icon";

type CategoryLinksProps = {
  activeSlug: string | null;
  query: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  location?: string | null;
  sort?: ListingSort;
};

function buildItems() {
  return [
    { label: "All listings", slug: null },
    ...CATEGORIES.map((category) => ({ label: category, slug: categoryToSlug(category) })),
  ];
}

const ITEMS = buildItems();

function hrefFor(item: (typeof ITEMS)[number], props: CategoryLinksProps) {
  return browseHref({
    categorySlug: item.slug,
    query: props.query,
    minPrice: props.minPrice,
    maxPrice: props.maxPrice,
    location: props.location,
    sort: props.sort,
  });
}

export function KeywordShortcuts({
  keywords,
  ...props
}: CategoryLinksProps & { keywords: string[] }) {
  if (keywords.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-0.5 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
        <TrendingUp aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
        Quick searches
      </span>
      {keywords.map((keyword) => (
        <Link
          key={keyword}
          href={browseHref({
            categorySlug: props.activeSlug,
            query: keyword,
            minPrice: props.minPrice,
            maxPrice: props.maxPrice,
            location: props.location,
            sort: props.sort,
          })}
          className="inline-flex min-h-11 items-center gap-1 rounded-control border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary-dash hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Search aria-hidden="true" className="h-3 w-3 text-muted-foreground" />
          {keyword}
        </Link>
      ))}
    </div>
  );
}

export function CategorySidebar(props: CategoryLinksProps) {
  const { activeSlug } = props;
  return (
    <nav aria-label="Categories" className="space-y-0.5 p-2">
      <p className="px-2.5 pb-1 pt-1.5 text-xs font-semibold text-muted-foreground">Categories</p>
      <ul>
        {ITEMS.map((item) => {
          const isActive = item.slug === activeSlug;
          return (
            <li key={item.label}>
              <Link
                href={hrefFor(item, props)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-2.5 rounded-control px-2.5 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  isActive
                    ? "bg-primary-soft font-semibold text-primary-soft-foreground"
                    : "text-foreground hover:bg-background",
                )}
              >
                <CategoryIcon
                  category={item.slug === null ? null : item.label}
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground",
                  )}
                />
                <span className="min-w-0 truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function CategoryTabs(props: CategoryLinksProps) {
  const { activeSlug } = props;
  return (
    <nav
      aria-label="Categories"
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:thin] sm:-mx-6 sm:px-6 lg:hidden"
    >
      {ITEMS.map((item) => {
        const isActive = item.slug === activeSlug;
        return (
          <Link
            key={item.label}
            href={hrefFor(item, props)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              isActive
                ? "border-primary-dash bg-primary-soft font-semibold text-primary-soft-foreground"
                : "border-border bg-surface text-foreground hover:border-primary-dash",
            )}
          >
            <CategoryIcon
              category={item.slug === null ? null : item.label}
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                isActive ? "text-primary" : "text-muted-foreground",
              )}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
