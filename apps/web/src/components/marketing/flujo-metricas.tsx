"use client";

import { useEffect, useRef } from "react";

/**
 * Solo hechos de producto verificables en el código (no son métricas de uso ni de clientes):
 * - Fuentes: 1 → Meta (workers/src/adapters/meta.py; ad-filters.tsx:37 y ads/page.tsx marcan TikTok/Google como «próximamente»).
 * - Formatos: 3 → imagen, vídeo, carrusel (AdFormat en types/index.ts, FORMAT_LABELS en lib/labels.ts).
 * - Nichos: 9 → type Niche en types/index.ts.
 * - Claves propias: 2 → Claude y kie.ai (app/(app)/settings/keys/page.tsx, BYOK).
 * Si cambia el código, actualiza aquí. No añadir cifras sin fuente en el repo.
 */
type Fact = { id: string; label: string; value: string };
const FACTS: Fact[] = [
  { id: "fuentes", label: "Fuente de ads hoy: Meta (UE y UK)", value: "1" },
  { id: "formatos", label: "Formatos: imagen, vídeo, carrusel", value: "3" },
  { id: "nichos", label: "Nichos para filtrar", value: "9" },
  { id: "byok", label: "API keys propias: Claude y kie.ai", value: "2" },
];

const FLOW = [
  ["Antes", "Explorar anuncios sin contexto, en pestañas y capturas sueltas."],
  ["Después", "Comparar anuncios con los filtros disponibles en un mismo lugar."],
] as const;

/** Ejemplo ilustrativo: cifras inventadas a propósito para ilustrar; no son resultados reales. */
const EXAMPLE = [
  ["Antes", "1,1 %", "Conversión de la ficha de producto"],
  ["Después", "1,8 %", "Tras probar ángulos y creatives con ads de referencia"],
] as const;

export function FlujoMetricas() {
  const showStats = true;
  const stats = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const el = stats.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    el.dataset.stats = "hidden";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.stats = "in";
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.stats;
    };
  }, [showStats]);

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-[clamp(5rem,12vh,9rem)]">
      <p className="font-mono text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
        Flujo ilustrativo
      </p>
      <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-16">
        {FLOW.map(([k, copy]) => (
          <div key={k}>
            <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">{k}</p>
            <p className="mt-3 max-w-sm text-[clamp(1.25rem,2.4vw,1.75rem)] leading-[1.25] tracking-[-0.015em]">
              {copy}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-16 rounded-2xl border border-white/10 p-6 md:p-8">
        <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
          Ejemplo ilustrativo · cifras inventadas, no son resultados reales
        </p>
        <div className="mt-6 grid gap-6 md:grid-cols-2 md:gap-12">
          {EXAMPLE.map(([k, v, note]) => (
            <div key={k}>
              <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">{k}</p>
              <p className="mt-2 text-[clamp(2rem,4.5vw,3rem)] leading-none font-medium tracking-[-0.03em] tabular-nums">
                {v}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{note}</p>
            </div>
          ))}
        </div>
      </div>
      {showStats && (
        <dl ref={stats} className="mt-16 grid grid-cols-2 gap-8 border-t border-white/10 pt-10 md:grid-cols-4">
          {FACTS.map((m, i) => (
            <div key={m.id} className="ws-stat" style={{ "--i": i * 0.9 } as React.CSSProperties}>
              <dd className="text-[clamp(1.75rem,4vw,2.75rem)] leading-none font-medium tracking-[-0.03em] tabular-nums">
                {m.value}
              </dd>
              <dt className="mt-2 font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">{m.label}</dt>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
