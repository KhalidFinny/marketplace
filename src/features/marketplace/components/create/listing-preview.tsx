import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { isCategory } from "@/features/marketplace/lib/categories";
import type { ListingFormValues } from "@/features/marketplace/lib/listing";
import { formatPrice } from "@/shared/lib/format";

const PRICE_PREVIEW_PATTERN = /^\d+(\.\d{1,2})?$/;

export function ListingPreview({
  values,
  previewUrls,
}: {
  values: ListingFormValues;
  previewUrls: string[];
}) {
  const parsedPrice = Number(values.price);
  const showPrice = PRICE_PREVIEW_PATTERN.test(values.price.trim()) && parsedPrice > 0;
  const category = isCategory(values.category) ? values.category : null;
  const email = values.sellerEmail.trim();
  const previewUrl = previewUrls[0] ?? null;

  return (
    <section aria-label="Listing preview">
      <h2 className="mb-3 text-sm font-semibold text-foreground">Preview</h2>
      <div className="rounded-card border border-border bg-surface p-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-background">
          {previewUrl ? (
            <>
              <Image
                src={previewUrl}
                alt="Listing photo preview"
                fill
                unoptimized
                className="object-cover"
              />
              {previewUrls.length > 1 ? (
                <span className="absolute bottom-2 right-2 rounded-md bg-foreground/80 px-2 py-1 text-xs font-semibold text-white">
                  {previewUrls.length} photos
                </span>
              ) : null}
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImageIcon aria-hidden="true" className="h-6 w-6" />
              <span className="text-[13px]">Your photo will appear here</span>
            </div>
          )}
        </div>
        <p className="mt-4 text-xl font-bold tracking-tight text-foreground tabular-nums">
          {showPrice ? formatPrice(parsedPrice) : "$0"}
        </p>
        <p className="mt-1 text-[15px] font-medium leading-snug text-foreground">
          {values.title.trim() || "Listing title"}
        </p>
        <p className="mt-2 text-[13px] text-muted-foreground">Listed just now</p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">in Palo Alto, CA</p>
        {category ? (
          <p className="mt-2 inline-block rounded-md bg-background px-2 py-1 text-xs font-semibold text-muted-foreground">
            {category}
          </p>
        ) : null}
        {values.description.trim() ? (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground/90">
            {values.description.trim()}
          </p>
        ) : null}
        <div className="mt-4 border-t border-border pt-3">
          <p className="text-xs font-semibold text-muted-foreground">Seller information</p>
          <p className="mt-1 break-all text-sm text-foreground">{email || "you@example.com"}</p>
        </div>
      </div>
    </section>
  );
}
