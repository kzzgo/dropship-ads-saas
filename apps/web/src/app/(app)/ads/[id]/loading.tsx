import { Skeleton } from "@/components/amicro/skeleton";

export default function AdDetailLoading() {
  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <Skeleton className="size-8" />
        <Skeleton className="h-8 w-56" />
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Skeleton className="aspect-[4/5] w-full rounded-xl" />
        </div>
        <div className="space-y-6 lg:col-span-7">
          <Skeleton className="h-5 w-2/3" />
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-[72px] rounded-lg" />
            ))}
          </div>
          <div className="space-y-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
