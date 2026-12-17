"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import { SoldOverlay } from "../sold-overlay";

export function ListingGallery({
  images,
  title,
  sold = false,
}: {
  images: string[];
  title: string;
  sold?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const hasMultiple = images.length > 1;
  const safeIndex = Math.min(activeIndex, images.length - 1);

  function step(direction: number) {
    if (!hasMultiple) return;
    setActiveIndex((index) => (index + direction + images.length) % images.length);
  }

  return (
    <section
      aria-label="Listing photos"
      aria-roledescription={hasMultiple ? "carousel" : undefined}
      onKeyDown={(event) => {
        if (!hasMultiple) return;
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          step(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          step(1);
        }
      }}
      className="flex min-h-0 flex-col gap-2"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-border bg-background lg:aspect-auto lg:min-h-0 lg:flex-1">
        {images.map((image, index) => (
          <Image
            key={image}
            src={image}
            alt={index === 0 ? title : `${title} photo ${index + 1}`}
            fill
            priority={index === 0}
            sizes="(min-width: 1024px) 520px, 100vw"
            className={cn(
              "object-cover transition-opacity duration-200",
              index === safeIndex ? "opacity-100" : "pointer-events-none opacity-0",
              sold && "grayscale",
            )}
            aria-hidden={index !== safeIndex}
          />
        ))}

        {sold ? <SoldOverlay size="detail" /> : null}

        {hasMultiple ? (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-control border border-border bg-surface/95 text-foreground transition-colors hover:border-primary-dash hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <ChevronLeft aria-hidden="true" className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-control border border-border bg-surface/95 text-foreground transition-colors hover:border-primary-dash hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <ChevronRight aria-hidden="true" className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 right-3 z-10 rounded-md bg-foreground/80 px-2 py-1 text-xs font-semibold tabular-nums text-white">
              {safeIndex + 1} / {images.length}
            </span>
          </>
        ) : null}
      </div>

      {hasMultiple ? (
        <div className="flex shrink-0 gap-2 overflow-x-auto pb-0.5">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === safeIndex ? "true" : undefined}
              className={cn(
                "relative h-14 w-20 shrink-0 overflow-hidden rounded-control border bg-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                index === safeIndex ? "border-primary" : "border-border hover:border-primary-dash",
              )}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="80px"
                className={cn(
                  "object-cover",
                  index !== safeIndex && "opacity-75",
                  sold && "grayscale",
                )}
              />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
