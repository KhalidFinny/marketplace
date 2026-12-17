import type { Listing } from "@/features/marketplace/lib/listing";
import { ListingCard } from "./listing-card";

export function ListingGrid({ listings }: { listings: Listing[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:gap-5">
      {listings.map((listing, index) => (
        <ListingCard key={listing.id} listing={listing} priority={index < 3} />
      ))}
    </div>
  );
}
