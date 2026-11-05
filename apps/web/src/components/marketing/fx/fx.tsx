"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Hover rico: glow blanco que sigue al cursor (solo transform/opacity) y,
 * opcionalmente, atracción magnética. Sin efecto en táctil ni reduced-motion.
 */
export function Fx({
  children,
  className,
  magnetic = 0,
  clip = false,
  size = 220,
  as = "span",
}: {
  children: ReactNode;
  className?: string;
  magnetic?: number;
  clip?: boolean;
  size?: number;
  as?: "span" | "div";
}) {
  const root = useRef<HTMLElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const Comp = as as "span";

  const ok = (e: React.PointerEvent) =>
    e.pointerType !== "touch" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onMove = (e: React.PointerEvent) => {
    const el = root.current;
    if (!el || !ok(e)) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (glow.current) {
      glow.current.style.transform = `translate3d(${x - size / 2}px,${y - size / 2}px,0)`;
    }
    if (magnetic) {
      const dx = (x - r.width / 2) * magnetic;
      const dy = (y - r.height / 2) * magnetic * 1.3;
      el.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`;
    }
  };
  const onLeave = () => {
    if (root.current && magnetic) root.current.style.transform = "";
  };

  return (
    <Comp
      ref={root as React.RefObject<HTMLSpanElement>}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("ws-fx", clip && "overflow-hidden", className)}
    >
      <span
        ref={glow}
        aria-hidden="true"
        className="ws-fx-glow"
        style={{ width: size, height: size }}
      />
      {children}
    </Comp>
  );
}
