import { Skeleton } from "@/components/amicro/skeleton";

export default function CollectionsLoading() {
  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="ml-auto h-8 w-40" />
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-xl border bg-card">
            <Skeleton className="aspect-[16/10] w-full rounded-none" />
            <div className="space-y-2 p-3">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
