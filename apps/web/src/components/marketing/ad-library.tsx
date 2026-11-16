"use client";

import { useMemo, useState } from "react";
import { Play, Search } from "lucide-react";
import { CardCoverFlow } from "@/components/amicro/card-cover-flow";
import { TiltCard } from "@/components/amicro/tilt-card";
import { AdArt } from "./ad-art";
import { Rise } from "./rise";
import { SampleTag } from "./section";
import { ADS, type Ad } from "./data";

type Fmt = "all" | "static" | "video";
type Ind = "all" | Ad["industry"];
type Perf = "top" | "scaling" | "new";

const selectCls =
  "h-9 appearance-none border border-border bg-transparent pr-7 pl-3 text-[0.75rem] text-foreground outline-none transition-colors duration-200 hover:border-white/30 focus-visible:border-[var(--lime)] [&>option]:bg-[#101010]";

function Chev() {
  return <span aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-1.5 -translate-y-[70%] rotate-45 border-r border-b border-muted-foreground" />;
}

function Metrics({ ad }: { ad: Ad }) {
  return (
    <div className="flex items-center justify-between gap-2 text-[0.625rem] text-muted-foreground tabular-nums">
      <span><b className="font-medium text-foreground">{ad.ctr}%</b> CTR</span>
      <span><b className="font-medium text-foreground">${ad.cpc.toFixed(2)}</b> CPC</span>
      <span><b className="font-medium text-[var(--lime)]">{ad.roas}x</b> ROAS</span>
    </div>
  );
}

function Creative({ ad, hoverZoom = true }: { ad: Ad; hoverZoom?: boolean }) {
  return (
    <div className="group/ad relative aspect-[3/4] overflow-hidden border border-border bg-[#101010] transition-[border-color] duration-300 hover:border-white/30">
      <AdArt kind={ad.art} className={`size-full ${hoverZoom ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ad:scale-[1.02]" : ""}`} />
      {ad.tag ? (
        <span className="absolute top-2 left-2 bg-[var(--lime)] px-1.5 py-0.5 text-[0.5625rem] font-medium text-[#080808]">{ad.tag}</span>
      ) : null}
      {ad.format === "video" ? (
        <span className="absolute right-2 bottom-2 grid size-6 place-items-center rounded-full bg-black/60 backdrop-blur-sm" aria-label="Video ad">
          <Play className="size-2.5 fill-current" aria-hidden />
        </span>
      ) : null}
    </div>
  );
}

export function AdLibraryExplorer() {
  const [fmt, setFmt] = useState<Fmt>("all");
  const [ind, setInd] = useState<Ind>("all");
  const [perf, setPerf] = useState<Perf>("top");
  const [q, setQ] = useState("");
  const [view, setView] = useState<"spread" | "grid">("spread");

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    let r = ADS.filter(
      (a) =>
        (fmt === "all" || a.format === fmt) &&
        (ind === "all" || a.industry === ind) &&
        (perf === "top" || (perf === "scaling" ? a.tag === "Scaling" : a.tag === "New")) &&
        (!term || `${a.brand} ${a.industry} ${a.art}`.toLowerCase().includes(term)),
    );
    if (perf === "top") r = [...r].sort((a, b) => b.roas - a.roas);
    return r;
  }, [fmt, ind, perf, q]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative">
          <span className="sr-only">Format</span>
          <select className={selectCls} value={fmt} onChange={(e) => setFmt(e.target.value as Fmt)}>
            <option value="all">All formats</option>
            <option value="static">Static</option>
            <option value="video">Video</option>
          </select>
          <Chev />
        </label>
        <label className="relative">
          <span className="sr-only">Industry</span>
          <select className={selectCls} value={ind} onChange={(e) => setInd(e.target.value as Ind)}>
            <option value="all">All industries</option>
            {["Apparel", "Footwear", "Accessories", "Home"].map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
          <Chev />
        </label>
        <label className="relative">
          <span className="sr-only">Performance</span>
          <select className={selectCls} value={perf} onChange={(e) => setPerf(e.target.value as Perf)}>
            <option value="top">Top performers</option>
            <option value="scaling">Scaling</option>
            <option value="new">New</option>
          </select>
          <Chev />
        </label>
        <label className="relative ml-auto min-w-[11rem] flex-1 sm:max-w-[15rem] sm:flex-none">
          <span className="sr-only">Search ads</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search ads..."
            className="h-9 w-full border border-border bg-transparent pr-8 pl-3 text-[0.75rem] outline-none transition-colors duration-200 placeholder:text-muted-foreground hover:border-white/30 focus-visible:border-[var(--lime)]"
          />
          <Search className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        </label>
      </div>

      <div className="mt-3 flex items-center justify-between text-[0.6875rem] text-muted-foreground">
        <span aria-live="polite">{list.length} {list.length === 1 ? "ad" : "ads"}</span>
        <div className="flex items-center gap-4">
          <SampleTag />
          <div role="group" aria-label="View" className="flex border border-border">
            {(["spread", "grid"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`px-3 py-1 capitalize transition-colors duration-200 ${view === v ? "bg-white/[0.07] text-foreground" : "hover:text-foreground"}`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Rise className="mt-4 border border-border bg-[#0b0b0b]" delay={0.1}>
        {list.length === 0 ? (
          <p className="grid min-h-72 place-items-center text-[0.875rem] text-muted-foreground">No ads match these filters.</p>
        ) : view === "spread" ? (
          <CardCoverFlow
            key={list.map((a) => a.id).join()}
            className="py-6"
            items={list.map((ad) => ({
              id: ad.id,
              label: `${ad.brand}, ${ad.format} ad`,
              node: <Creative ad={ad} hoverZoom={false} />,
              caption: (
                <span className="inline-flex flex-col items-center gap-1.5">
                  <span>{ad.brand} <span className="text-muted-foreground">· {ad.industry} · {ad.format}</span></span>
                  <Metrics ad={ad} />
                </span>
              ),
            }))}
          />
        ) : (
          <ul className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 xl:grid-cols-4">
            {list.map((ad) => (
              <li key={ad.id}>
                <TiltCard maxTilt={3} className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[3px]">
                  <Creative ad={ad} />
                  <div className="mt-2 space-y-1">
                    <div className="truncate text-[0.75rem]">{ad.brand}</div>
                    <Metrics ad={ad} />
                  </div>
                </TiltCard>
              </li>
            ))}
          </ul>
        )}
      </Rise>
    </div>
  );
}
