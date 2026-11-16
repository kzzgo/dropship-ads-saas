"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import { useFinePointer, useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * TiltCard de Amicro (rotateX/Y con spring según el puntero) sin el aspect/max-width/degradado
 * de stock: la card la pinta quien llama (`className`, p. ej. `glass`). Tilt contenido (≤ maxTilt)
 * + glare sutil. Off con reduced-motion o puntero no fino.
 */
export function TiltCard({
  children,
  className,
  as: Tag = "div",
  maxTilt = 4,
  disabled = false,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "article";
  maxTilt?: number;
  /** Sin tilt ni glare (solo el contenedor). */
  disabled?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const enabled = fine && !reduce && !disabled;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { damping: 22, stiffness: 220, mass: 0.5 };
  const rotateX = useSpring(useTransform(py, [0, 1], [maxTilt, -maxTilt]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-maxTilt, maxTilt]), spring);
  const gx = useTransform(px, (v) => `${(v * 100).toFixed(1)}%`);
  const gy = useTransform(py, (v) => `${(v * 100).toFixed(1)}%`);
  const glare = useMotionTemplate`radial-gradient(260px circle at ${gx} ${gy}, oklch(1 0 0 / 0.08), transparent 70%)`;
  const glareOpacity = useSpring(0, { damping: 24, stiffness: 200 });

  const Comp = motion[Tag];
  return (
    <Comp
      ref={ref as never}
      onPointerMove={(e: React.PointerEvent) => {
        if (!enabled || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        if (!r.width || !r.height) return;
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
        glareOpacity.set(1);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
        glareOpacity.set(0);
      }}
      style={enabled ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
      className={cn(
        "relative transition-[border-color,box-shadow] duration-200 focus-within:ring-2 focus-within:ring-ring/50",
        className,
      )}
    >
      {enabled ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ background: glare, opacity: glareOpacity }}
        />
      ) : null}
      {children}
    </Comp>
  );
}
