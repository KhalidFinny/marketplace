import { cn } from "@/shared/lib/utils";

export function SoldOverlay({ size = "card" }: { size?: "card" | "detail" }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      <span
        className={cn(
          "-rotate-12 border-2 border-white/90 bg-foreground/90 font-extrabold uppercase tracking-[0.14em] text-white shadow-sm",
          size === "card"
            ? "rounded-md px-4 py-1.5 text-2xl leading-none"
            : "rounded-control px-6 py-2 text-4xl leading-none",
        )}
      >
        Sold
      </span>
    </div>
  );
}
