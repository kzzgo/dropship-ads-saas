"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { motionAllowed, subscribeScroll } from "./scroll-driver";

export type Step = { n: string; t: string; p: string; art: ReactNode };

/**
 * Sección sticky guiada por scroll (progreso 0→1 → --p y data-step).
 * SSR / reduced-motion / ?reveal=1: layout estático con los 4 pasos visibles.
 */
export function StickySteps({ steps, header }: { steps: Step[]; header: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !motionAllowed()) return;
    el.dataset.scrub = "on";
    el.dataset.step = "0";
    const last = steps.length - 1;
    const off = subscribeScroll((vh) => {
      const r = el.getBoundingClientRect();
      const total = r.height - vh;
      const p = total > 0 ? Math.max(0, Math.min(1, -r.top / total)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
      const i = String(Math.min(last, Math.floor(p * steps.length)));
      if (el.dataset.step !== i) el.dataset.step = i;
    });
    return () => {
      off();
      delete el.dataset.scrub;
      delete el.dataset.step;
    };
  }, [steps.length]);

  return (
    <div ref={ref} className="ws-steps" style={{ "--n": steps.length } as CSSProperties}>
      <div className="ws-steps__pin">
        <div className="ws-steps__grid mx-auto w-(--ws-frame)">
          <div className="ws-steps__left">
            {header}
            <div className="ws-steps__list">
              <span className="ws-steps__bar" aria-hidden="true" />
              <ol>
                {steps.map((s, i) => (
                  <li key={s.n} data-i={i} className="ws-step">
                    <div className="ws-step__art" aria-hidden="true">
                      <svg className="size-full stroke-foreground" viewBox="0 0 120 80" fill="none">
                        {s.art}
                      </svg>
                    </div>
                    <span className="font-mono text-xs tracking-[0.16em] text-muted-foreground">{s.n}</span>
                    <h3 className="mt-2 mb-1.5 text-[1.2rem] font-medium tracking-[-0.02em]">{s.t}</h3>
                    <p className="ws-step__p text-[0.925rem] text-muted-foreground">{s.p}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="ws-steps__stage glass rounded-2xl" data-glow aria-hidden="true">
            {steps.map((s, i) => (
              <svg
                key={s.n}
                data-i={i}
                className="ws-stage__art stroke-foreground"
                viewBox="0 0 120 80"
                fill="none"
              >
                {s.art}
              </svg>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
