"use client";

import { useLayoutEffect, useRef } from "react";
import { FlujoMetricas } from "./flujo-metricas";

const STEPS = [
  ["Detecta", "Señales de Meta, TikTok y Google antes de que se saturen."],
  ["Decide", "Score, duración y variantes en una sola vista."],
  ["Actúa", "Guarda el ad, conecta Shopify y genera creatives."],
] as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Sección sticky guiada por scroll: 3 pasos con transición continua.
 * SSR / reduced-motion / ?reveal=1 → pasos apilados, todo visible (sin pin).
 * Con JS: la sección se alarga y el escenario queda fijo; el scroll fija
 * variables CSS (--v/--o/--g) que solo mueven transform y opacity.
 */
export function Producto() {
  const sec = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = sec.current;
    const st = stage.current;
    if (!el || !st) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const forced = new URLSearchParams(window.location.search).get("reveal") === "1";
    if (reduced || forced) return;

    el.dataset.mode = "pinned";
    let raf = 0;
    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight);
      const p = clamp(-r.top / total);
      for (let i = 0; i < 3; i++) {
        const c = (i + 0.5) / 3;
        let d = (p - c) * 3; // −1..1 respecto al centro del paso
        if ((i === 0 && d < 0) || (i === 2 && d > 0)) d = 0;
        const v = clamp(1 - (Math.abs(d) - 0.28) / 0.34);
        const g = clamp((p - i / 3) * 3);
        st.style.setProperty(`--v${i}`, v.toFixed(3));
        st.style.setProperty(`--o${i}`, d.toFixed(3));
        st.style.setProperty(`--g${i}`, g.toFixed(3));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      delete el.dataset.mode;
    };
  }, []);

  return (
    <section id="producto" className="scroll-mt-0">
    <div ref={sec} className="ws-pin">
      <div ref={stage} className="ws-stage">
        <div className="ws-pin-grid mx-auto w-full max-w-6xl px-6 py-[clamp(6rem,14vh,10rem)]">
          <p className="font-mono text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Qué hace
          </p>
          <div className="mt-8 grid items-end gap-10 md:grid-cols-[1fr_auto] md:gap-16">
            <ol className="ws-steps">
              {STEPS.map(([title, body], i) => (
                <li
                  key={title}
                  className="ws-step"
                  style={
                    {
                      "--v": `var(--v${i})`,
                      "--o": `var(--o${i})`,
                      "--g": `var(--g${i})`,
                    } as React.CSSProperties
                  }
                >
                  <span className="font-mono text-xs tracking-[0.14em] text-muted-foreground">
                    0{i + 1} / 03
                  </span>
                  <h2 className="ws-mask ws-giant mt-3 font-medium">
                    <span className="ws-mask-i">{title}</span>
                  </h2>
                  <p className="mt-5 max-w-md text-[clamp(1.125rem,2vw,1.5rem)] leading-snug text-ink-secondary">
                    {body}
                  </p>
                </li>
              ))}
            </ol>
            <ul className="ws-index hidden md:block" aria-hidden="true">
              {STEPS.map(([title], i) => (
                <li
                  key={title}
                  style={{ "--v": `var(--v${i})`, "--g": `var(--g${i})` } as React.CSSProperties}
                >
                  <span className="ws-index-line">
                    <span />
                  </span>
                  <span className="ws-index-t">{title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
    <FlujoMetricas />
    </section>
  );
}
