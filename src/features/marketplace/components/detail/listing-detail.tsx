import { ChevronLeft, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import type { Listing } from "@/features/marketplace/lib/listing";
import { formatPrice, formatRelativeTime } from "@/shared/lib/format";
import { BuyNowButton } from "./buy-now-button";
import { ListingGallery } from "./listing-gallery";
import { LocationMap } from "./location-map";
import { MessageSellerDialog } from "./message-seller-dialog";

export function ListingDetail({
  listing,
  canPurchase,
}: {
  listing: Listing;
  canPurchase: boolean;
}) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col px-4 py-3 sm:px-6 lg:h-[calc(100dvh-3.5rem)] lg:overflow-hidden lg:py-4">
      <div className="flex min-w-0 shrink-0 items-center gap-2.5">
        <Link
          href="/"
          aria-label="Back to Marketplace"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-muted-foreground transition-colors hover:border-primary-dash hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </Link>
        <div className="flex min-w-0 flex-1 items-baseline gap-3">
          <h1 className="min-w-0 truncate text-[22px] font-bold leading-tight tracking-tight text-foreground sm:text-[26px]">
            {listing.title}
          </h1>
          <p className="shrink-0 text-[22px] font-bold leading-none tracking-tight text-primary tabular-nums sm:text-[26px]">
            {formatPrice(listing.price)}
          </p>
        </div>
      </div>

      <div className="mt-3 grid min-h-0 flex-1 gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
        <ListingGallery
          images={listing.images}
          title={listing.title}
          sold={listing.status === "sold"}
        />

        <aside className="flex min-h-0 flex-col overflow-hidden rounded-card border border-border bg-surface">
          <div className="shrink-0 space-y-3 p-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-muted-foreground">
              <span className="inline-flex items-center rounded-md bg-primary-soft px-2 py-1 text-xs font-semibold text-primary-soft-foreground">
                {listing.category}
              </span>
              {listing.status === "sold" ? (
                <span className="inline-flex items-center rounded-md bg-foreground px-2 py-1 text-xs font-semibold text-white">
                  Sold
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                {listing.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                Listed {formatRelativeTime(listing.created_at)}
              </span>
            </div>

            <section>
              <h2 className="text-[13px] font-semibold text-foreground">Description</h2>
              <div className="mt-1.5 max-h-32 overflow-y-auto pr-1">
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                  {listing.description}
                </p>
              </div>
            </section>
          </div>

          <div className="flex min-h-0 flex-1 flex-col px-4">
            <LocationMap location={listing.location} />
          </div>

          <section className="mt-auto shrink-0 border-t border-border px-4 py-3">
            <h2 className="text-[13px] font-semibold text-foreground">Seller information</h2>
            <a
              href={`mailto:${listing.seller_email}`}
              className="mt-0.5 inline-block break-all rounded-control text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {listing.seller_email}
            </a>
          </section>

          <div className="shrink-0 space-y-2 border-t border-border p-3">
            {listing.status === "available" && canPurchase ? (
              <BuyNowButton listingId={listing.id} />
            ) : null}
            <MessageSellerDialog
              listingId={listing.id}
              sellerEmail={listing.seller_email}
              buttonVariant={
                listing.status === "available" && canPurchase ? "secondary" : "primary"
              }
            />
          </div>
        </aside>
      </div>
    </main>
  );
}
