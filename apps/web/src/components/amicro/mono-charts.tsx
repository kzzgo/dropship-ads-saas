/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import { useId } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

/**
 * Mono charts de Amicro (MonoRoundedAreaChart, MonoRoundedSparklineChart, MonoRoundedBarChart) reducidos
 * al trazado: sin la tarjeta/tema claro/hook `useIsMobile` del original (la tarjeta la pinta quien llama).
 * Línea monocroma de trazo redondeado + degradado, rejilla punteada, sin ejes marcados; el acento va por
 * `color`. `duration` > 0 hace que la línea se dibuje al montar (se monta al entrar en viewport);
 * con reduced-motion se pasa 0. Carga diferida (`next/dynamic`) desde la landing: recharts no entra en el First Load.
 */
export type Pt = { x: string; y: number };

const AXIS = { fontSize: 10, fill: "#929292" } as const;

function Tip({ active, payload, label, fmt }: { active?: boolean; payload?: { value?: number }[]; label?: string; fmt: (n: number) => string }) {
  if (!active || !payload?.length || payload[0].value == null) return null;
  return (
    <div className="border border-white/15 bg-[#101010] px-2 py-1 font-mono text-[0.6875rem] text-[#F5F5F5]">
      <span className="text-[#929292]">{label} · </span>
      {fmt(payload[0].value)}
    </div>
  );
}

export function MonoAreaChart({
  data,
  color = "#C8FF45",
  duration = 1200,
  fmt = (n) => String(n),
  className = "h-full w-full",
}: {
  data: Pt[];
  color?: string;
  duration?: number;
  fmt?: (n: number) => string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="2 4" vertical={false} stroke="rgba(255,255,255,0.07)" />
          <XAxis dataKey="x" tickLine={false} axisLine={false} tick={AXIS} interval="preserveStartEnd" minTickGap={28} />
          <YAxis tickLine={false} axisLine={false} tick={AXIS} tickFormatter={(v) => fmt(v as number)} width={52} />
          <Tooltip cursor={{ stroke: "rgba(255,255,255,0.2)" }} content={<Tip fmt={fmt} />} />
          <Area
            type="monotone"
            dataKey="y"
            stroke={color}
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={`url(#${id}g)`}
            isAnimationActive={duration > 0}
            animationDuration={duration}
            animationEasing="ease-out"
            activeDot={{ r: 3, fill: color, stroke: "none" }}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonoSparkline({
  data,
  color = "#C8FF45",
  duration = 1000,
  className = "h-full w-full",
}: {
  data: Pt[];
  color?: string;
  duration?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 2, left: 2, bottom: 4 }}>
          <Line
            type="monotone"
            dataKey="y"
            stroke={color}
            strokeWidth={1.5}
            strokeLinecap="round"
            dot={false}
            isAnimationActive={duration > 0}
            animationDuration={duration}
            animationEasing="ease-out"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonoBars({
  data,
  color = "#C8FF45",
  duration = 900,
  className = "h-full w-full",
}: {
  data: Pt[];
  color?: string;
  duration?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }} barCategoryGap={3}>
          <Bar dataKey="y" radius={[1, 1, 0, 0]} isAnimationActive={duration > 0} animationDuration={duration} animationEasing="ease-out">
            {data.map((_, i) => (
              <Cell key={i} fill={color} fillOpacity={0.35 + (0.65 * i) / Math.max(1, data.length - 1)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
