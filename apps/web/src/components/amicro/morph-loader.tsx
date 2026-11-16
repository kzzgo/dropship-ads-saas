/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import * as m from "motion/react-m";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * MorphLoader de Amicro (forma que muta borderRadius/rotate/scale) con `motion/react` (`m`).
 * `className` pinta el color (p. ej. `bg-[#C8FF45]`). Reduced-motion: forma estática.
 */
export function MorphLoader({ size = 14, className }: { size?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} aria-hidden>
      <m.span
        className={cn("block", className)}
        style={{ width: size, height: size, borderRadius: "25%" }}
        animate={
          reduce
            ? undefined
            : {
                borderRadius: ["25%", "50%", "50%", "25%", "25%"],
                rotate: [0, 90, 180, 270, 360],
                scale: [1, 0.8, 1.1, 0.8, 1],
              }
        }
        transition={{ duration: 2.2, ease: "easeInOut", repeat: Infinity }}
      />
    </span>
  );
}
