"use client";

import { useMemo, useState } from "react";
import { TiltCard } from "@/components/amicro/tilt-card";
import { LazyChart, toPts } from "./charts-lazy";
import { CountUp } from "./count-up";
import { Rise } from "./rise";
import { SampleTag } from "./section";
import { COMPETITORS, KPIS, REVENUE_GROWTH, REVENUE_TOTAL, revenueSeries, type Range, type Scope } from "./data";

const RANGES: { id: Range; label: string }[] = [
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
];
const SCOPES: { id: Scope; label: string }[] = [
  { id: "store", label: "Your store" },
  { id: "competitors", label: "Competitors" },
  { id: "industry", label: "Industry" },
];

const panel = "border border-border bg-[#0b0b0b]";

export function IntelligenceDashboard() {
  const [range, setRange] = useState<Range>("30d");
  const [scope, setScope] = useState<Scope>("store");
  const data = useMemo(() => revenueSeries(range, scope), [range, scope]);
  const total = REVENUE_TOTAL[scope][range];
  const money = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : `$${n}`);

  return (
    <div className="border border-border bg-[#101010] p-3 sm:p-4" aria-label="Intelligence dashboard (example data)" role="group">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div role="group" aria-label="Date range" className="flex border border-border">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={range === r.id}
              onClick={() => setRange(r.id)}
              className={`px-3 py-1.5 text-[0.6875rem] transition-colors duration-200 ${range === r.id ? "bg-white/[0.07] text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <div role="tablist" aria-label="Scope" className="flex items-center gap-4 text-[0.6875rem]">
            {SCOPES.map((s) => (
              <button
                key={s.id}
                role="tab"
                type="button"
                aria-selected={scope === s.id}
                onClick={() => setScope(s.id)}
                className={`inline-flex items-center gap-1.5 transition-colors duration-200 ${scope === s.id ? "text-[var(--lime)]" : "text-muted-foreground hover:text-foreground"}`}
              >
                {scope === s.id ? <span className="size-1.5 rounded-full bg-[var(--lime)]" aria-hidden /> : null}
                {s.label}
              </button>
            ))}
          </div>
          <SampleTag className="hidden sm:inline-flex" />
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-12">
        <Rise delay={0} className={`${panel} p-4 lg:col-span-7`}>
          <div className="text-[0.75rem] text-muted-foreground">Total Revenue</div>
          <div className="mt-1 flex items-baseline gap-3">
            <CountUp value={total} className="text-[clamp(1.75rem,3vw,2.5rem)] font-light tracking-[-0.03em] tabular-nums" />
            <span className="text-[0.75rem] text-[var(--lime)]">↑ {REVENUE_GROWTH[scope]}</span>
          </div>
          <LazyChart
            key={`${range}-${scope}`}
            kind="area"
            data={data}
            fmt={money}
            label={`Revenue over ${range}, example data`}
            className="mt-3 h-[190px] w-full"
          />
        </Rise>

        <Rise delay={0.12} className="lg:col-span-5">
          <TiltCard className={`${panel} h-full p-4`} maxTilt={3}>
            <div className="text-[0.75rem] text-muted-foreground">Top Competitors</div>
            <ol className="mt-3 divide-y divide-border">
              {COMPETITORS.map((c) => (
                <li key={c.name} className="grid grid-cols-[1rem_1.75rem_1fr_auto_3rem] items-center gap-3 py-2.5 text-[0.75rem]">
                  <span className="text-muted-foreground tabular-nums">{c.rank}</span>
                  <span className="grid size-7 place-items-center border border-border bg-white/[0.04] text-[0.625rem] text-muted-foreground" aria-hidden>
                    {c.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="truncate">{c.name}</span>
                  <span className="tabular-nums">{c.rev}</span>
                  <span className={`text-right tabular-nums ${c.up ? "text-[var(--lime)]" : "text-muted-foreground"}`}>
                    {c.up ? "↑" : "↓"} {c.growth.replace(/[+-]/, "")}
                  </span>
                </li>
              ))}
            </ol>
          </TiltCard>
        </Rise>

        <Rise delay={0.24} className="lg:col-span-12">
          <div className={`${panel} p-4`}>
            <div className="text-[0.75rem] text-muted-foreground">Key Metrics</div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {KPIS.map((k) => (
                <TiltCard key={k.key} className="border border-border bg-[#101010] p-3" maxTilt={4}>
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <div className="text-[1.375rem] font-light tracking-[-0.02em] tabular-nums">{k.value}</div>
                      <div className="mt-0.5 text-[0.6875rem] text-muted-foreground">
                        {k.key} <span className="ml-1 text-[var(--lime)]">{k.key === "CPC" ? "↓" : "↑"} {k.delta.replace(/[+-]/, "+").replace("++", "+")}</span>
                      </div>
                    </div>
                    <LazyChart kind="spark" data={toPts(k.data)} label={`${k.key} trend, example data`} className="h-9 w-20" />
                  </div>
                </TiltCard>
              ))}
              <div className="border border-border bg-[#101010] p-3">
                <div className="mb-1 text-[0.6875rem] text-muted-foreground">Weekly ROAS</div>
                <LazyChart kind="bars" data={toPts([3.2, 3.6, 3.5, 4.0, 4.3, 4.4, 4.6, 4.8])} label="Weekly ROAS bars, example data" className="h-[42px] w-full" />
              </div>
            </div>
          </div>
        </Rise>
      </div>
      <p className="mt-3 text-[0.625rem] text-muted-foreground sm:hidden">Example data — not real results.</p>
    </div>
  );
}
