import { AdCardSkeleton } from "@/components/ads/ad-card-skeleton";
import { Skeleton } from "@/components/amicro/skeleton";

export default function AdsLoading() {
  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-6 w-10 rounded-full" />
      </div>
      <div className="flex items-start gap-6">
        <aside className="hidden w-72 shrink-0 lg:block">
          <Skeleton className="h-[640px] w-full rounded-xl" />
        </aside>
        <section className="min-w-0 flex-1">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
            {Array.from({ length: 12 }, (_, i) => (
              <AdCardSkeleton key={i} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
