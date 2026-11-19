"use client";

import { useId, useRef } from "react";
import { useInView } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * Gráficos mínimos en SVG (sin librerías): línea lima + degradado + rejilla sutil + punto final, y barras.
 * Llenan su contenedor (viewBox 0–100 con `preserveAspectRatio="none"` y trazos no escalados). La línea se dibuja
 * progresivamente (1,2 s) al entrar en viewport; reduced-motion: estático.
 */
const LIME = "#C8FF45";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function pts(data: number[], top: number, bottom: number) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  return data.map((v, i) => ({ x: (i / (data.length - 1)) * 97, y: bottom - ((v - min) / span) * (bottom - top) }));
}

export function LineChart({
  data,
  label,
  className = "",
  grid = false,
  fill = true,
  dot = false,
  stroke = 1.5,
}: {
  data: number[];
  label: string;
  className?: string;
  grid?: boolean;
  fill?: boolean;
  dot?: boolean;
  stroke?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const reduce = useReducedMotion();
  const gid = useId().replace(/:/g, "");
  const p = pts(data, dot ? 8 : 6, 94);
  const line = p.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(2)} ${q.y.toFixed(2)}`).join(" ");
  const last = p[p.length - 1];
  const on = reduce || seen;
  const t = reduce ? "none" : `stroke-dashoffset 1.2s ${EASE}`;
  return (
    <div ref={ref} role="img" aria-label={label} className={`relative ${className}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={LIME} stopOpacity="0.2" />
            <stop offset="1" stopColor={LIME} stopOpacity="0" />
          </linearGradient>
        </defs>
        {grid
          ? [20, 40, 60, 80].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" vectorEffect="non-scaling-stroke" />)
          : null}
        {fill ? <path d={`${line} L${last.x} 100 L0 100 Z`} fill={`url(#${gid})`} style={{ opacity: on ? 1 : 0, transition: reduce ? "none" : `opacity 1.2s ${EASE} 0.2s` }} /> : null}
        <path d={line} pathLength={1} fill="none" stroke={LIME} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeDasharray: 1, strokeDashoffset: on ? 0 : 1, transition: t }} />
      </svg>
      {dot ? (
        <span
          aria-hidden
          className="absolute size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--lime)] shadow-[0_0_0_4px_rgba(200,255,69,0.16)]"
          style={{ left: `${last.x}%`, top: `${last.y}%`, opacity: on ? 1 : 0, transition: reduce ? "none" : `opacity 0.4s ease 1.1s` }}
        />
      ) : null}
    </div>
  );
}

export function Bars({ data, label, className = "" }: { data: number[]; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const reduce = useReducedMotion();
  const max = Math.max(...data);
  const min = Math.min(...data) * 0.8;
  return (
    <div ref={ref} role="img" aria-label={label} className={`flex items-end gap-[5px] ${className}`}>
      {data.map((v, i) => (
        <span
          key={i}
          className="block flex-1 origin-bottom rounded-[1px]"
          style={{
            height: `${22 + ((v - min) / (max - min)) * 78}%`,
            background: LIME,
            opacity: 0.3 + 0.7 * (i / (data.length - 1)),
            transform: reduce || seen ? "scaleY(1)" : "scaleY(0)",
            transition: reduce ? "none" : `transform 0.9s ${EASE} ${i * 60}ms`,
          }}
        />
      ))}
    </div>
  );
}
