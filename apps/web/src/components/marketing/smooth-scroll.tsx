"use client";

import { useEffect } from "react";

/**
 * Lenis (smooth scroll) acoplado a ScrollTrigger, solo en el árbol de marketing y en diferido.
 * Se omite con prefers-reduced-motion (scroll nativo) y con puntero táctil (rendimiento móvil).
 * Los enlaces ancla (#intelligence…) los resuelve Lenis con `anchors`.
 */
export function SmoothScroll() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touch = window.matchMedia("(hover: none)");
    if (mq.matches || touch.matches) return;
    let cancelled = false;
    let off = () => {};
    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ duration: 1.1, anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      off = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    })();
    return () => {
      cancelled = true;
      off();
    };
  }, []);
  return null;
}
