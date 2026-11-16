/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import { lazy, Suspense, type ReactNode } from "react";
import { useFinePointer, useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * TiltCard de Amicro (rotateX/Y con spring según el puntero) sin el aspect/max-width/degradado
 * de stock: la card la pinta quien llama (`className`, p. ej. `glass`). Tilt contenido (≤ maxTilt)
 * + glare sutil. Off con reduced-motion o puntero no fino.
 */
export type TiltProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "article";
  maxTilt?: number;
  /** Sin tilt ni glare (solo el contenedor). */
  disabled?: boolean;
};

export const TILT_BASE = "relative transition-[border-color,box-shadow] duration-200 focus-within:ring-2 focus-within:ring-ring/50";

const TiltCardMotion = lazy(() => import("./tilt-card-motion"));

/** Con tilt apagado (disabled, reduced-motion o puntero no fino) es un elemento plano: sin `motion` ni springs. */
export function TiltCard({ children, className, as: Tag = "div", maxTilt = 4, disabled = false }: TiltProps) {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  if (disabled || reduce || !fine) return <Tag className={cn(TILT_BASE, className)}>{children}</Tag>;
  return (
    <Suspense fallback={<Tag className={cn(TILT_BASE, className)}>{children}</Tag>}>
      <TiltCardMotion as={Tag} maxTilt={maxTilt} className={className}>
        {children}
      </TiltCardMotion>
    </Suspense>
  );
}

