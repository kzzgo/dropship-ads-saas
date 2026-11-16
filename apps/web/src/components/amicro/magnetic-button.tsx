"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useSpring } from "motion/react";
import { useFinePointer, useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * MagneticButton de Amicro adaptado a Catchr: en vez de ser un `<motion.button>` de stock,
 * es un wrapper que da tirón magnético + spring a CUALQUIER hijo (nuestro `Button`,
 * con `asChild`/`Link`, `loading`, tamaños y verde metálico intactos).
 * Off con reduced-motion y con puntero no fino. No altera la accesibilidad del hijo.
 */
export function MagneticButton({
  children,
  className,
  range = 56,
  strength = 0.3,
}: {
  children: ReactNode;
  className?: string;
  /** px alrededor del botón donde empieza a atraer. */
  range?: number;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const x = useSpring(0, { stiffness: 220, damping: 18, mass: 0.5 });
  const y = useSpring(0, { stiffness: 220, damping: 18, mass: 0.5 });
  const enabled = fine && !reduce;

  useEffect(() => {
    if (!enabled) {
      x.set(0);
      y.set(0);
      return;
    }
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const inside =
        e.clientX > r.left - range && e.clientX < r.right + range &&
        e.clientY > r.top - range && e.clientY < r.bottom + range;
      if (!inside) {
        x.set(0);
        y.set(0);
        return;
      }
      x.set((e.clientX - (r.left + r.width / 2)) * strength);
      y.set((e.clientY - (r.top + r.height / 2)) * strength);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, range, strength, x, y]);

  return (
    <motion.span ref={ref} style={{ x, y }} className={cn("inline-flex", className)}>
      {children}
    </motion.span>
  );
}
