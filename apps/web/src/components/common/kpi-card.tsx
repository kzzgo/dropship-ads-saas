import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/amicro/skeleton";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  delta,
  variant = "default",
  loading = false,
  className,
  children,
}: {
  label: ReactNode;
  value?: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  delta?: number;
  variant?: "default" | "mini";
  loading?: boolean;
  className?: string;
  /** Contenido libre en lugar de value (p. ej. tarjeta bloqueada). */
  children?: ReactNode;
}) {
  const mini = variant === "mini";
  return (
    <div
      className={cn(
        "relative overflow-hidden",
        mini ? "rounded-lg bg-muted/50 p-3" : "min-h-[104px] rounded-xl border bg-card p-4 transition-colors duration-200 hover:border-foreground/25",
        className,
      )}
    >
      {mini ? null : (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-foreground/30 to-transparent"
        />
      )}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {Icon ? <Icon className="size-3.5" aria-hidden /> : null}
        <span className="flex items-center gap-1">{label}</span>
      </div>
      <div className="mt-1 flex items-end gap-2">
        {loading ? (
          <Skeleton className={mini ? "h-6 w-16" : "h-9 w-24"} />
        ) : (
          <div
            className={cn(
              "tabular font-semibold",
              mini ? "text-lg" : "text-3xl tracking-tight",
            )}
          >
            {children ?? value}
          </div>
        )}
        {delta !== undefined && !loading ? (
          <Badge variant={delta >= 0 ? "success" : "danger"} size="sm" className="tabular mb-1">
            {delta >= 0 ? <ArrowUp aria-hidden /> : <ArrowDown aria-hidden />}
            {Math.abs(delta)} %
          </Badge>
        ) : null}
      </div>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
