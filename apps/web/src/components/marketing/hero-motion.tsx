"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { heroState } from "./hero-state";

/**
 * Orquesta el Hero Convergence con GSAP (cargado en diferido, solo en la landing):
 *  1. Entrada (~2,3 s): filamentos convergen (1,5 s) → lima en el foco → titular por máscara vertical línea a línea
 *     (900 ms) → copy (500 ms) → CTAs (400 ms) → «Scroll to explore».
 *  2. Scroll (ScrollTrigger, scrub, sin pin): el bloque de texto sube con parallax y se desvanece, la esfera se abre
 *     y se apaga hacia la siguiente sección. Sin scroll-jacking.
 * prefers-reduced-motion: no se arma nada; el SSR ya es el estado final.
 */
export function HeroMotion({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let cleanup = () => {};

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));

      const ctx = gsap.context(() => {
        heroState.conv = 0;
        heroState.lime = 0;
        heroState.scroll = 0;
        gsap.set(q("[data-h]"), { opacity: 0 });
        gsap.set(q("[data-hl]"), { y: 0, yPercent: 105 }); // y:0 pisa el px que GSAP lee del translateY(105%) del CSS previo
        gsap.set(".ws-stage", { opacity: 1 });
        el.classList.add("is-live"); // desactiva el respaldo CSS

        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(heroState, { conv: 1, duration: 1.5, ease: "power3.inOut" }, 0.1)
          .to(heroState, { lime: 1, duration: 1.2, ease: "power2.out" }, 0.9)
          .to(q("[data-hl]"), { y: 0, yPercent: 0, duration: 0.9, stagger: 0.12 }, 0.7)
          .to(q("[data-h='copy']"), { opacity: 1, y: 0, duration: 0.5 }, 1.45)
          .to(q("[data-h='cta']"), { opacity: 1, y: 0, duration: 0.4 }, 1.75)
          .to(q("[data-h='hint']"), { opacity: 1, duration: 0.4 }, 2.1);
        gsap.set(q("[data-h='copy']"), { y: 14 });
        gsap.set(q("[data-h='cta']"), { y: 10 });

        // Scroll ligado a la timeline: parallax del texto + apertura de la esfera.
        const text = q("[data-parallax]");
        gsap.to(text, {
          yPercent: -18,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(heroState, {
          scroll: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 },
        });
      }, el);

      cleanup = () => ctx.revert();
    })();

    return () => {
      cancelled = true;
      cleanup();
      heroState.conv = 1;
      heroState.lime = 1;
      heroState.scroll = 0;
    };
  }, []);

  return (
    <section id="top" ref={root} className={className}>
      {children}
    </section>
  );
}
