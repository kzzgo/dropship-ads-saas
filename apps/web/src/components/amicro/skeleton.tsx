/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
import { cn } from "@/lib/utils";

/**
 * Skeleton de Amicro (barrido de brillo) con tokens de Catchr, en CSS puro (sin `motion`).
 * Misma API que `ui/skeleton` (className). Estático con reduced-motion (ver `.amicro-skeleton-sweep`).
 */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("relative overflow-hidden rounded-md bg-muted", className)}
      {...props}
    >
      <div
        aria-hidden
        className="amicro-skeleton-sweep absolute inset-y-0 left-0 w-[80%] bg-[linear-gradient(90deg,transparent,oklch(1_0_0/0.06),transparent)]"
      />
    </div>
  );
}
