import { MapPin } from "lucide-react";
import { buildOsmEmbedUrl } from "@/features/marketplace/lib/locations";

export function LocationMap({ location }: { location: string }) {
  const mapUrl = buildOsmEmbedUrl(location);
  if (!mapUrl) return null;

  return (
    <section
      aria-label="Listing location"
      className="flex min-h-0 flex-1 flex-col overflow-hidden pb-3"
    >
      <div className="flex shrink-0 items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
          <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
          Location
        </h2>
        <span className="text-xs text-muted-foreground">{location}</span>
      </div>
      <div className="relative mt-2 min-h-40 flex-1 overflow-hidden rounded-control border border-border bg-background lg:min-h-0">
        <iframe
          title={`Map of the ${location} area`}
          src={mapUrl}
          loading="lazy"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    </section>
  );
}
