import Link from "next/link";
import {
  CategorySidebar,
  CategoryTabs,
  KeywordShortcuts,
} from "@/features/marketplace/components/browse/category-nav";
import { EmptyState } from "@/features/marketplace/components/browse/empty-state";
import { ListingFilters } from "@/features/marketplace/components/browse/listing-filters";
import { ListingGrid } from "@/features/marketplace/components/browse/listing-grid";
import { SearchForm } from "@/features/marketplace/components/browse/search-form";
import { categoryToSlug, slugToCategory } from "@/features/marketplace/lib/categories";
import { parseListingSort, parsePriceParam } from "@/features/marketplace/lib/filters";
import {
  browseListings,
  getListingLocations,
  getPopularKeywords,
} from "@/features/marketplace/lib/listings";

export const dynamic = "force-dynamic";

type HomePageProps = {
  searchParams: Promise<{
    q?: string | string[];
    category?: string | string[];
    min?: string | string[];
    max?: string | string[];
    location?: string | string[];
    sort?: string | string[];
  }>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const query = firstParam(params.q).trim().slice(0, 100);
  const category = slugToCategory(firstParam(params.category));
  const categorySlug = category ? categoryToSlug(category) : null;
  const minPrice = parsePriceParam(firstParam(params.min));
  const maxPrice = parsePriceParam(firstParam(params.max));
  const rawLocation = firstParam(params.location).trim().slice(0, 120);
  const sort = parseListingSort(firstParam(params.sort));

  const [locations, keywords] = await Promise.all([getListingLocations(), getPopularKeywords()]);
  const activeLocation = rawLocation && locations.includes(rawLocation) ? rawLocation : null;

  const listings = await browseListings({
    query,
    category,
    minPrice,
    maxPrice,
    location: activeLocation,
    sort,
  });

  const hasExtraFilters = Boolean(
    minPrice !== null || maxPrice !== null || activeLocation || sort !== "newest",
  );
  const hasFilters = Boolean(category || query || hasExtraFilters);
  const heading = category ?? (query ? `Results for “${query}”` : "Today's picks");
  const countLabel = `${listings.length} ${listings.length === 1 ? "listing" : "listings"}`;
  const linkProps = {
    query,
    minPrice,
    maxPrice,
    location: activeLocation,
    sort,
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:py-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sidebar-scroll sticky top-[4.5rem] max-h-[calc(100dvh-5.5rem)] space-y-3 overflow-y-auto pb-1">
            <ListingFilters
              idPrefix="sidebar"
              categorySlug={categorySlug}
              locations={locations}
              {...linkProps}
            />
            <div className="rounded-card border border-border bg-surface">
              <CategorySidebar activeSlug={categorySlug} {...linkProps} />
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <div className="mb-3 space-y-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h1 className="text-[26px] font-bold leading-none tracking-tight text-foreground">
                  {heading}
                </h1>
                <p className="text-sm text-muted-foreground">{countLabel}</p>
                {hasFilters ? (
                  <Link
                    href="/"
                    className="rounded-control px-1 py-1 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    Clear filters
                  </Link>
                ) : null}
              </div>
              <SearchForm categorySlug={categorySlug} {...linkProps} />
            </div>

            <KeywordShortcuts keywords={keywords} activeSlug={categorySlug} {...linkProps} />

            <CategoryTabs activeSlug={categorySlug} {...linkProps} />

            <div className="lg:hidden">
              <ListingFilters
                idPrefix="mobile"
                categorySlug={categorySlug}
                locations={locations}
                {...linkProps}
              />
            </div>
          </div>

          {listings.length > 0 ? (
            <ListingGrid listings={listings} />
          ) : (
            <EmptyState
              variant={hasFilters ? "filtered" : "empty"}
              query={query}
              category={category}
              hasExtraFilters={hasExtraFilters}
            />
          )}
        </section>
      </div>
    </main>
  );
}
