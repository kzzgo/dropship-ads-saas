import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  icon: Icon,
  loading = false,
  className,
  children,
}: {
  label: string;
  value?: ReactNode;
  icon?: LucideIcon;
  loading?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative flex min-h-[104px] flex-col gap-2 overflow-hidden rounded-xl border bg-card p-4",
        className,
      )}
    >
      {loading ? (
        <>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-8 w-28" />
        </>
      ) : (
        <>
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            {Icon ? <Icon className="size-3.5" aria-hidden /> : null}
            {label}
          </div>
          <div className="text-3xl font-semibold tracking-tight tabular">{value}</div>
          {children}
        </>
      )}
    </div>
  );
}
