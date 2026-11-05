"use client";

import { useEffect, useRef } from "react";

/**
 * Métricas verificadas (§2c 3B). Un slot solo se muestra con `value` confirmado
 * por su dueño (CTO/datos, producto, workers, generator). Hoy ninguno está
 * confirmado → `value: null` → slot oculto. Con <2 verificadas no hay franja.
 * No inventar cifras: rellenar solo con datos confirmados.
 */
type Metric = { id: string; label: string; value: string | null };
const METRICS: Metric[] = [
  { id: "paises", label: "Países", value: null },
  { id: "plataformas", label: "Plataformas", value: null },
  { id: "cadencia", label: "Actualización (horas)", value: null },
  { id: "formatos", label: "Formatos", value: null },
];

const FLOW = [
  ["Antes", "Explorar anuncios sin contexto, en pestañas y capturas sueltas."],
  ["Después", "Comparar anuncios con los filtros disponibles en un mismo lugar."],
] as const;

export function FlujoMetricas() {
  const verified = METRICS.filter((m) => m.value);
  const showStats = verified.length >= 2;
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
      {showStats && (
        <dl ref={stats} className="mt-20 grid grid-cols-2 gap-8 border-t border-white/10 pt-10 md:grid-cols-4">
          {verified.map((m, i) => (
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
