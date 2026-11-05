"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/**
 * Fade + translate una sola vez al entrar en viewport.
 * SSR renderiza visible; solo se oculta (antes del primer paint) si hay JS,
 * no hay prefers-reduced-motion y no se pidió `?reveal=1`.
 */
export function Reveal({
  as,
  className,
  delay,
  children,
}: {
  as?: ElementType;
  className?: string;
  /** Retardo del reveal en ms (escalonado). */
  delay?: number;
  children: ReactNode;
}) {
  const Comp: ElementType = as ?? "div";
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const forced = new URLSearchParams(window.location.search).get("reveal") === "1";
    if (reduced || forced || !("IntersectionObserver" in window)) return;

    // Ya visible al cargar (hero): no parpadea ni se oculta.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) return;

    el.dataset.reveal = "hidden";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "in";
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.reveal;
    };
  }, []);

  return (
    <Comp
      ref={ref}
      className={className}
      style={delay ? ({ "--rd": `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Comp>
  );
}
