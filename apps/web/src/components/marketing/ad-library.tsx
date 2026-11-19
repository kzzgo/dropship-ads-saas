"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Play, Search } from "lucide-react";
import { Rise } from "./rise";
import { Illustrative } from "./section";
import { ADS, type Ad } from "./data";

type Fmt = "all" | "static" | "video";
type Ind = "all" | Ad["industry"];
type Perf = "top" | "scaling" | "new";

const selectCls =
  "h-[34px] appearance-none rounded-[5px] border border-border bg-white/[0.02] pr-8 pl-3 text-[0.8125rem] text-foreground outline-none transition-colors duration-200 hover:border-white/30 focus-visible:border-[var(--lime)] [&>option]:bg-[#030303]";

function Chev() {
  return <span aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-1.5 -translate-y-[65%] rotate-45 border-r border-b border-muted-foreground" />;
}

function Metrics({ ad }: { ad: Ad }) {
  return (
    <div className="mt-2.5 flex items-center justify-center gap-2.5 text-[0.65rem] whitespace-nowrap text-muted-foreground tabular-nums">
      <span><b className="font-normal text-foreground">{ad.ctr}%</b> CTR</span>
      <span><b className="font-normal text-foreground">${ad.cpc.toFixed(2)}</b> CPC</span>
      <span><b className="font-normal text-foreground">{ad.roas}x</b> ROAS</span>
    </div>
  );
}

function AdCard({ ad }: { ad: Ad }) {
  return (
    <figure className="group/ad rounded-[5px] bg-[#030303] p-[3px] pb-2.5">
      <div className="relative aspect-[191/247] overflow-hidden rounded-[4px] border border-border bg-[#030303] transition-[border-color] duration-300 group-hover/ad:border-white/30">
        <Image
          src={ad.src}
          alt={ad.alt}
          fill
          sizes="(min-width:1024px) 200px, (min-width:640px) 25vw, 45vw"
          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ad:scale-[1.03]"
        />
        {ad.tag ? (
          <span className="absolute top-2 left-2 rounded-[3px] bg-[var(--lime)] px-1.5 py-[3px] text-[0.5625rem] leading-none font-medium text-[#000000]">{ad.tag}</span>
        ) : null}
        {ad.play === "corner" ? (
          <span className="absolute right-2 bottom-2 grid size-5 place-items-center rounded-[3px] bg-black/65" role="img" aria-label="Video ad">
            <Play className="size-2.5 fill-current" aria-hidden />
          </span>
        ) : null}
        {ad.play === "center" ? (
          <span className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/60 backdrop-blur-[2px]" role="img" aria-label="Video ad">
            <Play className="size-4 translate-x-px fill-current" aria-hidden />
          </span>
        ) : null}
      </div>
      <figcaption>
        <span className="sr-only">{ad.brand}</span>
        <Metrics ad={ad} />
      </figcaption>
    </figure>
  );
}

export function AdLibraryExplorer() {
  const [fmt, setFmt] = useState<Fmt>("all");
  const [ind, setInd] = useState<Ind>("all");
  const [perf, setPerf] = useState<Perf>("top");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return ADS.filter(
      (a) =>
        (fmt === "all" || a.format === fmt) &&
        (ind === "all" || a.industry === ind) &&
        (perf === "top" || (perf === "scaling" ? a.tag === "Scaling" : a.tag === "New")) &&
        (!term || `${a.brand} ${a.industry} ${a.format}`.toLowerCase().includes(term)),
    );
  }, [fmt, ind, perf, q]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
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
            {["Apparel", "Footwear", "Accessories"].map((i) => (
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
        <label className="relative ml-auto min-w-[11rem] flex-1 sm:max-w-[16.2rem] sm:flex-none sm:basis-[16.2rem]">
          <span className="sr-only">Search ads</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search ads..."
            className="h-[34px] w-full rounded-[5px] border border-border bg-white/[0.02] pr-9 pl-3 text-[0.8125rem] outline-none transition-colors duration-200 placeholder:text-muted-foreground hover:border-white/30 focus-visible:border-[var(--lime)]"
          />
          <Search className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        </label>
      </div>

      {list.length === 0 ? (
        <p className="mt-5 grid min-h-[285px] place-items-center rounded-[5px] border border-border text-[0.875rem] text-muted-foreground" aria-live="polite">No ads match these filters.</p>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-5 md:grid-cols-4">
          {list.map((ad, i) => (
            <li key={ad.id}>
              <Rise delay={i * 0.1} y={20}>
                <AdCard ad={ad} />
              </Rise>
            </li>
          ))}
        </ul>
      )}
      <Illustrative />
    </div>
  );
}
