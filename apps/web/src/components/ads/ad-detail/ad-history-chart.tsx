"use client";

import { useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { LazyMotion } from "motion/react";
import * as m from "motion/react-m";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { EASE } from "@/lib/motion";
import { LineChart } from "lucide-react";
import type { AdSnapshot } from "@/types";
import { EmptyState } from "@/components/layout/empty-state";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatCompact, formatDate, formatNumber } from "@/lib/format";

const loadFeatures = () => import("motion/react").then((x) => x.domAnimation);

const config = {
  eu_total_reach: { label: "Alcance UE", color: "var(--foreground)" },
} satisfies ChartConfig;

/** Estilo "mono rounded" de Amicro: serie en gris/blanco (sin verde de marca), trazo redondeado y punto activo. */
export function AdHistoryChart({ snapshots }: { snapshots: AdSnapshot[] }) {
  const [range, setRange] = useState<"30" | "all">("all");
  const reduce = useReducedMotion();

  if (!snapshots.length) {
    return (
      <EmptyState
        icon={LineChart}
        title="Aún no hay histórico para este anuncio"
        description="Cuando registremos nuevos snapshots verás aquí la evolución del alcance."
      />
    );
  }

  const last = snapshots[snapshots.length - 1].date;
  const from = Date.parse(last) - 30 * 86_400_000;
  const data = range === "30" ? snapshots.filter((s) => Date.parse(s.date) >= from) : snapshots;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Alcance UE por snapshot</h3>
        <Tabs value={range} onValueChange={(v) => setRange(v as "30" | "all")}>
          <TabsList variant="segmented">
            <TabsTrigger value="30">30D</TabsTrigger>
            <TabsTrigger value="all">TODO</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <LazyMotion features={loadFeatures}>
      <m.div
        key={range}
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
      >
      <ChartContainer config={config} className="aspect-auto h-64 w-full">
        <AreaChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
          <defs>
            <linearGradient id="fill-reach" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-eu_total_reach)" stopOpacity={0.14} />
              <stop offset="100%" stopColor="var(--color-eu_total_reach)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(v: string) => formatDate(v).slice(0, 6)}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={(v: number) => formatCompact(v)}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                className="rounded-lg border bg-popover text-xs"
                labelFormatter={(_, p) => formatDate(String(p?.[0]?.payload?.date ?? ""))}
                formatter={(v) => formatNumber(Number(v))}
              />
            }
          />
          <Area
            dataKey="eu_total_reach"
            type="monotone"
            stroke="var(--color-eu_total_reach)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="url(#fill-reach)"
            isAnimationActive={!reduce}
            animationDuration={350}
            dot={false}
            activeDot={{ r: 4, fill: "var(--background)", stroke: "var(--color-eu_total_reach)", strokeWidth: 2 }}
          />
        </AreaChart>
      </ChartContainer>
      </m.div>
      </LazyMotion>
    </div>
  );
}
