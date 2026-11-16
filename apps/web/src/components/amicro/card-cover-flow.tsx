/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import { useState, type ReactNode } from "react";
import * as m from "motion/react-m";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * CardCoverFlow de Amicro (carrusel 3D: la card activa al frente, las demás giradas en perspectiva
 * con spring) adaptado a contenido propio: cada item aporta su propio `node` (sin Unsplash) y
 * `caption` bajo la card activa. Cambios respecto al original:
 * - Cards mayores y de radio pequeño (brief), controles cuadrados, `aria` + teclado (← →).
 * - Reduced-motion: sin spring (transición instantánea).
 */
export type CoverFlowItem = { id: string; label: string; node: ReactNode; caption?: ReactNode };

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--lime)]";

export function CardCoverFlow({
  items,
  className = "",
  cardWidth = 210,
  step = 120,
}: {
  items: CoverFlowItem[];
  className?: string;
  cardWidth?: number;
  step?: number;
}) {
  const reduce = useReducedMotion();
  const [raw, setActive] = useState(Math.floor(items.length / 2));
  const active = Math.min(raw, Math.max(0, items.length - 1));
  const go = (i: number) => setActive(Math.max(0, Math.min(items.length - 1, i)));

  return (
    <div
      className={`relative flex w-full flex-col items-center select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lime)] ${className}`}
      role="group"
      aria-roledescription="carousel"
      aria-label="Ad spread"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(active - 1);
        if (e.key === "ArrowRight") go(active + 1);
      }}
    >
      <div
        className="relative flex w-full items-center justify-center overflow-hidden [transform-style:preserve-3d]"
        style={{ perspective: "1200px", height: cardWidth * (4 / 3) + 72 }}
      >
        {items.map((item, i) => {
          const offset = i - active;
          const abs = Math.abs(offset);
          const isActive = offset === 0;
          return (
            <m.div
              key={item.id}
              className="absolute top-6 cursor-pointer"
              style={{ width: cardWidth, zIndex: 100 - abs }}
              initial={false}
              animate={{
                x: offset * step,
                rotateY: isActive ? 0 : offset < 0 ? 42 : -42,
                z: isActive ? 60 : -abs * 60,
                scale: isActive ? 1.04 : 1 - abs * 0.06,
                opacity: abs > 3 ? 0 : 1 - abs * 0.2,
              }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 26 }}
              onClick={() => go(i)}
              aria-hidden={abs > 3 ? true : undefined}
              role="group"
              aria-roledescription="slide"
              aria-label={`${item.label} (${i + 1} / ${items.length})${isActive ? ", selected" : ""}`}
            >
              <div className={isActive ? "" : "pointer-events-none brightness-75"}>{item.node}</div>
            </m.div>
          );
        })}
      </div>

      <div className="mt-2 min-h-6 text-center text-[0.8125rem] text-foreground" aria-live="polite">
        {items[active]?.caption}
      </div>

      <div className="mt-5 flex items-center gap-3 border border-border px-1.5 py-1">
        <button
          type="button"
          onClick={() => go(active - 1)}
          disabled={active === 0}
          aria-label="Previous ad"
          className="inline-flex size-6 items-center justify-center text-muted-foreground transition-colors duration-200 hover:text-foreground disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--lime)]"
        >
          <ChevronLeft className="size-3.5" />
        </button>
        <div className="flex items-center">
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to ${it.label}`}
              aria-current={i === active ? "true" : undefined}
              className={`group/dot flex h-6 min-w-6 items-center justify-center ${FOCUS}`}
            >
              <span
                aria-hidden
                className={`block h-1 transition-all duration-300 ${i === active ? "w-5 bg-[var(--lime)]" : "w-1.5 bg-white/25 group-hover/dot:bg-white/50"}`}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(active + 1)}
          disabled={active === items.length - 1}
          aria-label="Next ad"
          className="inline-flex size-6 items-center justify-center text-muted-foreground transition-colors duration-200 hover:text-foreground disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--lime)]"
        >
          <ChevronRight className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
