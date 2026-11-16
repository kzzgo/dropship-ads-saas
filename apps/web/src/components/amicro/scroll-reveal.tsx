/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import { useLayoutEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { motion, useInView } from "motion/react";
import { EASE } from "@/lib/motion";

const cache = new Map<string, ReturnType<typeof motion.create>>();
function motionTag(tag: ElementType) {
  const key = typeof tag === "string" ? tag : "";
  const hit = key ? cache.get(key) : undefined;
  if (hit) return hit;
  const made = motion.create(tag as "div");
  if (key) cache.set(key, made);
  return made;
}

/**
 * ScrollReveal de Amicro (fade + y al entrar en viewport) adaptado a Catchr:
 * - SSR y primer render visibles (sin JS no se oculta nada).
 * - Solo se "arma" (oculta antes del primer paint) si el bloque está bajo el fold,
 *   no hay prefers-reduced-motion ni `?reveal=1`.
 * - `as` conserva la semántica (`ol`, `span`, …).
 */
export function ScrollReveal({
  as,
  className,
  children,
  duration = 0.35,
  yOffset = 16,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  duration?: number;
  yOffset?: number;
}) {
  const Comp = motionTag(as ?? "div") as ElementType;
  const ref = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px", amount: 0.12 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const forced = new URLSearchParams(window.location.search).get("reveal") === "1";
    if (reduced || forced) return;
    // Ya visible al cargar (hero): no parpadea ni se oculta.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setArmed(true);
  }, []);

  const shown = !armed || inView;
  return (
    <Comp
      ref={ref}
      className={className}
      initial={false}
      animate={shown ? "in" : "out"}
      variants={{
        out: { opacity: 0, y: yOffset, transition: { duration: 0 } },
        in: { opacity: 1, y: 0, transition: { duration, ease: EASE } },
      }}
    >
      {children}
    </Comp>
  );
}
