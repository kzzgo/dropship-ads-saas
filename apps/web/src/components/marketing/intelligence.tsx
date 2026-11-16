"use client";

import { useState } from "react";
import Image from "next/image";
import { CountUp } from "./count-up";
import { Rise } from "./rise";
import { Illustrative } from "./section";
import { Bars, LineChart } from "./viz";
import { COMPETITORS, KPIS, REVENUE_GROWTH, REVENUE_SERIES, REVENUE_TOTAL, ROAS_BARS, type Range } from "./data";

const RANGES: { id: Range; label: string }[] = [
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
];

const panel = "rounded-[5px] border border-border bg-[#0a0a0a]";

export function IntelligenceDashboard() {
  const [range, setRange] = useState<Range>("30d");

  return (
    <div>
      <div className="rounded-[7px] border border-border bg-[#0d0d0d] p-3.5" role="group" aria-label="Intelligence dashboard (illustrative data)">
        <label className="relative inline-block">
          <span className="sr-only">Date range</span>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as Range)}
            className="h-[31px] appearance-none rounded-[5px] border border-border bg-transparent pr-8 pl-3 text-[0.75rem] text-muted-foreground outline-none transition-colors duration-200 hover:border-white/30 focus-visible:border-[var(--lime)] [&>option]:bg-[#101010]"
          >
            {RANGES.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
          <span aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-1.5 -translate-y-[65%] rotate-45 border-r border-b border-muted-foreground" />
        </label>

        <div className="mt-3 grid gap-2.5 md:grid-cols-[minmax(0,1fr)_minmax(0,0.987fr)]">
          <Rise delay={0} className={`${panel} flex min-h-[200px] flex-col p-3.5`}>
            <div className="text-[0.8125rem] text-muted-foreground">Total Revenue</div>
            <div className="mt-1.5 flex items-baseline gap-3">
              <CountUp key={range} value={REVENUE_TOTAL[range]} className="text-[1.875rem] leading-none font-light tracking-[-0.02em] tabular-nums" />
              <span className="text-[0.8125rem] text-[var(--lime)]">↑ {REVENUE_GROWTH[range]}</span>
            </div>
            <LineChart key={range} data={REVENUE_SERIES[range]} grid dot label={`Revenue, ${RANGES.find((r) => r.id === range)?.label.toLowerCase()}, illustrative data`} className="mt-2 min-h-[110px] flex-1" />
          </Rise>

          <Rise delay={0.1} className={`${panel} min-h-[200px] p-3.5`}>
            <div className="text-[0.875rem] text-foreground">Top Competitors</div>
            <ol className="mt-3.5 space-y-[15px]">
              {COMPETITORS.map((c) => (
                <li key={c.name} className="grid grid-cols-[1rem_2rem_1fr_auto_4.25rem] items-center gap-3 text-[0.875rem]">
                  <span className="text-muted-foreground tabular-nums">{c.rank}</span>
                  <Image src={c.avatar} alt="" width={32} height={32} className="size-8 rounded-[4px] border border-border object-cover" />
                  <span className="truncate">{c.name}</span>
                  <span className="tabular-nums">{c.rev}</span>
                  <span className="text-right text-[var(--lime)] tabular-nums">↑ {c.growth}</span>
                </li>
              ))}
            </ol>
          </Rise>
        </div>

        <Rise delay={0.2} className="mt-3 border-t border-border pt-3.5">
          <div className="text-[0.8125rem] text-foreground">Key Metrics</div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 md:grid-cols-[1fr_1fr_1fr_0.7fr]">
            {KPIS.map((k) => (
              <div key={k.key} className="rounded-[5px] border border-border bg-[#0a0a0a] px-3.5 py-3">
                <div className="text-[1.625rem] leading-none font-light tracking-[-0.02em] tabular-nums">{k.value}</div>
                <div className="mt-2 text-[0.75rem] text-muted-foreground">
                  {k.key} <span className="ml-1 text-[var(--lime)]">{k.up ? "↑" : "↓"} {k.delta}</span>
                </div>
              </div>
            ))}
            <div className="rounded-[5px] border border-border bg-[#0a0a0a] p-3">
              <Bars data={ROAS_BARS} label="ROAS trend bars, illustrative data" className="h-full min-h-[46px]" />
            </div>
          </div>
        </Rise>
      </div>
      <Illustrative />
    </div>
  );
}
