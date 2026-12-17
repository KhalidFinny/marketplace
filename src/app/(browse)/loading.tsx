import { Skeleton } from "@/shared/components/ui/skeleton";

const PLACEHOLDER_KEYS = [
  "skeleton-1",
  "skeleton-2",
  "skeleton-3",
  "skeleton-4",
  "skeleton-5",
  "skeleton-6",
  "skeleton-7",
  "skeleton-8",
];

export default function HomeLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <Skeleton className="h-[560px] rounded-card" />
        </aside>
        <section className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Skeleton className="h-8 w-48" />
              <Skeleton className="mt-3 h-5 w-24" />
            </div>
            <Skeleton className="h-[88px] w-full lg:max-w-[26rem]" />
          </div>
          <Skeleton className="mt-4 h-11 w-full" />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:gap-5">
            {PLACEHOLDER_KEYS.map((key) => (
              <div key={key} className="rounded-card border border-border bg-surface p-2">
                <Skeleton className="aspect-[4/3] w-full rounded-[10px]" />
                <Skeleton className="ml-1.5 mt-3 h-5 w-20" />
                <Skeleton className="ml-1.5 mt-2 h-4 w-4/5" />
                <Skeleton className="ml-1.5 mt-3 h-3.5 w-28" />
                <Skeleton className="ml-1.5 mt-1.5 h-3.5 w-20" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
