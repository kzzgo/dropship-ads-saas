/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/** IOSSpinner de Amicro: 12 radios con fade escalonado. Con reduced-motion queda estático. */
export function IOSSpinner({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={cn("relative inline-block size-4 shrink-0", className)} role="presentation" aria-hidden>
      {Array.from({ length: 12 }).map((_, i) => (
        <span key={i} className="absolute inset-0" style={{ transform: `rotate(${i * 30}deg)` }}>
          <motion.span
            className="mx-auto block h-[28%] w-[8%] rounded-full bg-current"
            animate={reduce ? { opacity: 0.2 + (i / 12) * 0.8 } : { opacity: [1, 0.2] }}
            transition={reduce ? { duration: 0 } : { duration: 1, repeat: Infinity, delay: i / 12, ease: "linear" }}
          />
        </span>
      ))}
    </span>
  );
}
