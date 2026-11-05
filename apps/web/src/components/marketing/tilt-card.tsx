"use client";

import type { ReactNode } from "react";
import { useTilt } from "@/hooks/use-tilt";
import { cn } from "@/lib/utils";

/** Card de cristal de presentación con tilt (≤4º) + glare. Solo landing. */
export function TiltCard({ className, children }: { className?: string; children: ReactNode }) {
  const tilt = useTilt<HTMLDivElement>();
  return (
    <div
      {...tilt}
      className={cn(
        "glass glass-tilt rounded-2xl hover:border-glass-border-hover focus-within:ring-2 focus-within:ring-ring/50",
        className,
      )}
    >
      {children}
    </div>
  );
}
