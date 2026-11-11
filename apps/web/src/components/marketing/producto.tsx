"use client";

import { useRef } from "react";
import { FlujoMetricas } from "./flujo-metricas";
import { Reveal } from "./fx/reveal";

/**
 * Copy verificado contra el código (ver flujo-metricas.tsx para las fuentes):
 * - Detecta: solo Meta (UE/UK) hoy; TikTok/Google aparecen como «próximamente».
 * - Decide: score (score-badge), días activos y variantes (ad-kpis.tsx).
 * - Actúa: colecciones, Shopify y generador con API keys propias (Claude + kie.ai).
 */
const CARDS = [
  {
    n: "01",
    title: "Detecta",
    body: "Anuncios de Meta en la UE y UK, filtrables por país, formato, nicho y CTA.",
    more: "TikTok y Google llegarán después; hoy el catálogo es solo Meta.",
  },
  {
    n: "02",
    title: "Decide",
    body: "Score, días activos y variantes de cada anuncio en una sola vista.",
    more: "Ordena y filtra por score mínimo o por duración para quedarte con lo que aguanta.",
  },
  {
    n: "03",
    title: "Actúa",
    body: "Guarda el ad en una colección, conecta Shopify y genera creatives.",
    more: "El generador usa tus propias API keys (Claude y kie.ai).",
  },
] as const;

function Card({ n, title, body, more }: (typeof CARDS)[number]) {
  const ref = useRef<HTMLLIElement>(null);

  const onMove = (e: React.PointerEvent<HTMLLIElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    // Tilt mínimo (≤ 3°).
    el.style.setProperty("--ry", `${((px - 0.5) * 5).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - py) * 5).toFixed(2)}deg`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <li
      ref={ref}
      tabIndex={0}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="ws-card flex flex-col p-6 outline-none focus-visible:ring-1 focus-visible:ring-white/40 md:p-7"
    >
      <span className="font-mono text-xs tracking-[0.14em] text-muted-foreground">{n} / 03</span>
      <h3 className="mt-10 text-2xl font-medium tracking-[-0.02em]">{title}</h3>
      <p className="mt-3 text-[0.9375rem] leading-snug text-ink-secondary">{body}</p>
      <div className="ws-card-more">
        <div>
          <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-snug text-muted-foreground">{more}</p>
        </div>
      </div>
    </li>
  );
}

export function Producto() {
  return (
    <section id="producto" className="scroll-mt-0">
      <div className="mx-auto w-full max-w-6xl px-6 py-[clamp(5rem,12vh,9rem)]">
        <Reveal>
          <p className="ws-item font-mono text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Qué hace
          </p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {CARDS.map((c) => (
              <Card key={c.title} {...c} />
            ))}
          </ul>
        </Reveal>
      </div>
      <FlujoMetricas />
    </section>
  );
}
