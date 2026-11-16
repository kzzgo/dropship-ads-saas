import { Skeleton } from "@/components/amicro/skeleton";

export function AdCardSkeleton() {
  return (
    <div
      aria-hidden
      className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-card"
    >
      <div className="space-y-2 p-3">
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-6 w-14" />
          <Skeleton className="h-6 w-14" />
          <Skeleton className="h-6 w-14" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="size-8 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>
      <Skeleton className="aspect-[4/5] rounded-none" />
      <div className="p-2">
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}
