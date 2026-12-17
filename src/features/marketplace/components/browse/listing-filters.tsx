"use client";

import { ChevronDown, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { browseHref } from "@/features/marketplace/lib/categories";
import {
  LISTING_SORTS,
  type ListingSort,
  parseListingSort,
  parsePriceParam,
} from "@/features/marketplace/lib/filters";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

type ListingFiltersProps = {
  idPrefix: string;
  categorySlug: string | null;
  query: string;
  minPrice: number | null;
  maxPrice: number | null;
  location: string | null;
  sort: ListingSort;
  locations: string[];
};

export function ListingFilters({
  idPrefix,
  categorySlug,
  query,
  minPrice,
  maxPrice,
  location,
  sort,
  locations,
}: ListingFiltersProps) {
  const router = useRouter();
  const [minValue, setMinValue] = useState(minPrice != null ? String(minPrice) : "");
  const [maxValue, setMaxValue] = useState(maxPrice != null ? String(maxPrice) : "");
  const [locationValue, setLocationValue] = useState(location ?? "all");
  const [sortValue, setSortValue] = useState<ListingSort>(sort);
  const hasLocalFilters =
    minPrice != null || maxPrice != null || location != null || sort !== "newest";
  const [isOpen, setIsOpen] = useState(hasLocalFilters);

  useEffect(() => {
    setMinValue(minPrice != null ? String(minPrice) : "");
    setMaxValue(maxPrice != null ? String(maxPrice) : "");
    setLocationValue(location ?? "all");
    setSortValue(sort);
  }, [minPrice, maxPrice, location, sort]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(
      browseHref({
        categorySlug,
        query,
        minPrice: parsePriceParam(minValue),
        maxPrice: parsePriceParam(maxValue),
        location: locationValue === "all" ? null : locationValue,
        sort: parseListingSort(sortValue),
      }),
    );
  }

  return (
    <details
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group rounded-card border border-border bg-surface"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 [&::-webkit-details-marker]:hidden">
        <SlidersHorizontal aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
        Filters &amp; sort
        {hasLocalFilters ? <span className="text-xs font-medium text-primary">Active</span> : null}
        <ChevronDown
          aria-hidden="true"
          className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <form onSubmit={handleSubmit} className="space-y-3 border-t border-border p-3">
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-muted-foreground">Price range</span>
          <div className="grid grid-cols-2 gap-2">
            <Input
              id={`${idPrefix}-min-price`}
              value={minValue}
              onChange={(event) => setMinValue(event.target.value)}
              placeholder="Min $"
              aria-label="Minimum price"
              inputMode="decimal"
              className="h-11 text-sm"
            />
            <Input
              id={`${idPrefix}-max-price`}
              value={maxValue}
              onChange={(event) => setMaxValue(event.target.value)}
              placeholder="Max $"
              aria-label="Maximum price"
              inputMode="decimal"
              className="h-11 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-location`}
            className="block text-xs font-medium text-muted-foreground"
          >
            Location
          </label>
          <Select value={locationValue} onValueChange={setLocationValue}>
            <SelectTrigger
              id={`${idPrefix}-location`}
              aria-label="Location"
              className="h-11 text-sm"
            >
              <SelectValue placeholder="All locations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All locations</SelectItem>
              {locations.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-sort`}
            className="block text-xs font-medium text-muted-foreground"
          >
            Sort by
          </label>
          <Select
            value={sortValue}
            onValueChange={(value) => setSortValue(parseListingSort(value))}
          >
            <SelectTrigger
              id={`${idPrefix}-sort`}
              aria-label="Sort listings"
              className="h-11 text-sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LISTING_SORTS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button type="submit" className="flex-1">
            Apply filters
          </Button>
          <Link
            href={browseHref({ categorySlug, query })}
            className="inline-flex h-11 items-center justify-center rounded-control px-3 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            Reset
          </Link>
        </div>
      </form>
    </details>
  );
}
