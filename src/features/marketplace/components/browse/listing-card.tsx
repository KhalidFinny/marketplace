import { Clock, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/features/marketplace/lib/listing";
import { formatPrice, formatRelativeTime } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { SoldOverlay } from "../sold-overlay";
import { CategoryIcon } from "./category-icon";

export function ListingCard({
  listing,
  priority = false,
}: {
  listing: Listing;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/listing/${listing.id}`}
      className="group flex flex-col rounded-card border border-border bg-surface p-2 pb-3 transition-colors hover:border-primary-dash focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[8px] border border-border bg-background">
        <Image
          src={listing.image_url}
          alt={listing.title}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 300px, (min-width: 768px) 250px, 48vw"
          className={cn(
            "object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
            listing.status === "sold" && "grayscale",
          )}
        />
        {listing.status === "sold" ? <SoldOverlay /> : null}
        <span className="absolute bottom-2 left-2 z-20 inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-xs font-semibold leading-none text-foreground">
          <CategoryIcon category={listing.category} className="h-3.5 w-3.5 text-primary" />
          {listing.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-1 pb-0.5 pt-2.5">
        <p className="text-[22px] font-bold leading-none tracking-tight text-foreground tabular-nums">
          {formatPrice(listing.price)}
        </p>
        <h2 className="mt-1.5 line-clamp-2 text-[15px] font-medium leading-snug text-foreground">
          {listing.title}
        </h2>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            {listing.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            Listed {formatRelativeTime(listing.created_at)}
          </span>
        </div>
      </div>
    </Link>
  );
}
