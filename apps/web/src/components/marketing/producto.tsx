"use client";

import { useLayoutEffect, useRef } from "react";
import { FlujoMetricas } from "./flujo-metricas";

const STEPS = [
  ["Detecta", "Señales de Meta, TikTok y Google antes de que se saturen."],
  ["Decide", "Score, duración y variantes en una sola vista."],
  ["Actúa", "Guarda el ad, conecta Shopify y genera creatives."],
] as const;

const BARS = [0.35, 0.6, 0.42, 0.85, 0.55, 1, 0.7, 0.48, 0.9, 0.62, 0.4, 0.75];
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
  const score = useRef<HTMLSpanElement>(null);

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
      if (score.current) {
        const g1 = clamp((p - 1 / 3) * 3);
        score.current.textContent = String(Math.round(g1 * 87));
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
        <div className="mx-auto grid w-full max-w-5xl items-center gap-10 px-6 py-[clamp(6rem,14vh,10rem)] md:grid-cols-2 md:gap-16 ws-pin-grid">
          <div>
            <p className="font-mono text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Qué hace
            </p>
            <ol className="ws-steps mt-10">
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
                  <h2 className="ws-mask mt-3 text-[clamp(2.5rem,6.5vw,5rem)] leading-[1.02] font-medium tracking-[-0.04em]">
                    <span className="ws-mask-i">{title}</span>
                  </h2>
                  <p className="mt-4 max-w-xs text-lg leading-normal text-ink-secondary">{body}</p>
                  <span className="ws-tick mt-6" aria-hidden="true">
                    <span />
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="ws-visual" aria-hidden="true">
            {/* 01 Detecta: señales que emergen */}
            <div className="ws-frame" style={{ "--v": "var(--v0)", "--o": "var(--o0)", "--g": "var(--g0)" } as React.CSSProperties}>
              <p className="ws-cap">Señales · Meta · TikTok · Google</p>
              <div className="flex h-40 items-end gap-2">
                {BARS.map((b, k) => (
                  <span
                    key={k}
                    className="ws-bar"
                    style={{ "--h": b, "--k": k } as React.CSSProperties}
                  />
                ))}
              </div>
              <span className="ws-scan" />
            </div>
            {/* 02 Decide: score */}
            <div className="ws-frame" style={{ "--v": "var(--v1)", "--o": "var(--o1)", "--g": "var(--g1)" } as React.CSSProperties}>
              <p className="ws-cap">Score</p>
              <p className="mt-2 text-[clamp(4rem,9vw,6.5rem)] leading-none font-medium tracking-[-0.05em] tabular-nums">
                <span ref={score}>87</span>
                <span className="ml-1 text-2xl text-muted-foreground">/100</span>
              </p>
              <span className="ws-meter">
                <span />
              </span>
              <div className="mt-5 flex gap-8 font-mono text-xs tracking-[0.1em] text-muted-foreground uppercase">
                <span>Duración · 42 d</span>
                <span>Variantes · 12</span>
              </div>
            </div>
            {/* 03 Actúa: cards que se abren en abanico */}
            <div className="ws-frame" style={{ "--v": "var(--v2)", "--o": "var(--o2)", "--g": "var(--g2)" } as React.CSSProperties}>
              <p className="ws-cap">Guardar · Shopify · Creatives</p>
              <div className="ws-fan">
                {[0, 1, 2].map((k) => (
                  <span key={k} className="ws-fan-card" style={{ "--k": k } as React.CSSProperties}>
                    <i />
                    <i />
                    <i />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <FlujoMetricas />
    </section>
  );
}
