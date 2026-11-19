"use client";

import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";

/**
 * Orquesta los reveals de sus descendientes (`.ws-item`, `.ws-word-i`, `.ws-line`).
 * SSR renderiza visible; solo se arma (antes del primer paint) si hay JS,
 * no hay prefers-reduced-motion y no se pidió `?reveal=1`.
 */
export function Reveal({
  as,
  className,
  children,
}: {
  as?: ElementType;
  className?: string;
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

    el.dataset.reveal = "hidden";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "in";
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    // Un frame con el estado oculto pintado → la intro del hero también anima.
    const raf = requestAnimationFrame(() => io.observe(el));
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      delete el.dataset.reveal;
    };
  }, []);

  return (
    <Comp ref={ref} className={className}>
      {children}
    </Comp>
  );
}

/** Texto con máscara: cada palabra sube desde una ventana recortada. */
export function Words({
  text,
  start = 0,
  className,
}: {
  text: string;
  start?: number;
  className?: string;
}) {
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={i}>
          <span className="ws-word">
            <span className="ws-word-i" style={{ "--i": start + i } as React.CSSProperties}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
