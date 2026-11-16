/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Skeleton de Amicro (barrido de brillo) con tokens de Catchr.
 * Misma API que `ui/skeleton` (className). Estático con reduced-motion.
 */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  const reduce = useReducedMotion();
  return (
    <div
      data-slot="skeleton"
      className={cn("relative overflow-hidden rounded-md bg-muted", className)}
      {...props}
    >
      {reduce ? null : (
        <motion.div
          aria-hidden
          className="absolute inset-y-0 left-0 w-[80%] bg-[linear-gradient(90deg,transparent,oklch(1_0_0/0.06),transparent)]"
          initial={{ x: "-100%" }}
          animate={{ x: "150%" }}
          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
        />
      )}
    </div>
  );
}
