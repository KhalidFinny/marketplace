import { SearchX, Tag } from "lucide-react";
import Link from "next/link";
import type { Category } from "@/features/marketplace/lib/categories";
import { Button } from "@/shared/components/ui/button";

type EmptyStateProps =
  | { variant: "empty" }
  | {
      variant: "filtered";
      query: string;
      category: Category | null;
      hasExtraFilters?: boolean;
    };

export function EmptyState(props: EmptyStateProps) {
  if (props.variant === "empty") {
    return (
      <div className="flex flex-col items-center rounded-card border border-border bg-surface px-6 py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Tag aria-hidden="true" className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-foreground">No listings yet</h2>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          Be the first to post something for sale in your area.
        </p>
        <Button asChild className="mt-5">
          <Link href="/create">Create listing</Link>
        </Button>
      </div>
    );
  }

  const { query, category, hasExtraFilters } = props;
  const message = query
    ? `Nothing matched “${query}”. Try another keyword or browse a different category.`
    : category
      ? `${category} has no listings matching these filters right now. Try another category or clear filters.`
      : hasExtraFilters
        ? "No listings match these filters. Try widening the price range or choosing another location."
        : "No listings yet in this category. Try another category or browse all listings.";

  return (
    <div className="flex flex-col items-center rounded-card border border-border bg-surface px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-background text-muted-foreground">
        <SearchX aria-hidden="true" className="h-5 w-5" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-foreground">No listings found</h2>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{message}</p>
      <Button asChild variant="secondary" className="mt-5">
        <Link href="/">Browse all listings</Link>
      </Button>
    </div>
  );
}
