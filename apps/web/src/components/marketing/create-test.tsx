"use client";

import { useEffect, useRef, useState } from "react";
import * as m from "motion/react-m";
import { MorphLoader } from "@/components/amicro/morph-loader";
import { TiltCard } from "@/components/amicro/tilt-card";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { AdArt } from "./ad-art";
import { LazyChart, toPts } from "./charts-lazy";
import { L_EASE } from "./motion";
import { Rise } from "./rise";
import { SampleTag } from "./section";
import { VARIANTS } from "./data";

type Phase = "generating" | "testing" | "winner";

/** Todo es simulado en cliente (sin llamadas): demuestra el flujo Generate → Testing → Winner con datos de ejemplo. */
export function CreateTestStudio() {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("testing");
  const [round, setRound] = useState(0);
  const [sel, setSel] = useState(0);
  const [prompt, setPrompt] = useState("Create 3 variations of this ad with a more premium, minimal aesthetic.");
  const timers = useRef<number[]>([]);
  const v = VARIANTS[sel];

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const generate = () => {
    timers.current.forEach(clearTimeout);
    setPhase("generating");
    timers.current = [
      window.setTimeout(() => {
        setRound((r) => r + 1);
        setSel(0);
        setPhase("testing");
      }, 1600),
      window.setTimeout(() => setPhase("winner"), 4200),
    ];
  };

  const busy = phase === "generating";
  const pill =
    phase === "generating" ? "Generating…" : phase === "testing" ? "Testing…" : "Winner found";

  return (
    <div className="grid border border-border bg-[#101010] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="border-b border-border p-4 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between">
          <span className="text-[0.8125rem]">Generate variations</span>
          <SampleTag />
        </div>
        <label className="mt-3 block">
          <span className="sr-only">Prompt</span>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            className="w-full resize-none border border-border bg-[#0b0b0b] p-3 text-[0.75rem] leading-[1.5] text-muted-foreground outline-none transition-colors duration-200 focus-visible:border-[var(--lime)]"
          />
        </label>
        <button
          type="button"
          onClick={generate}
          disabled={busy}
          className="ws-btn ws-btn--lime relative mt-3 inline-flex h-8 items-center gap-2 overflow-hidden bg-[var(--lime)] px-3 text-[0.75rem] font-medium text-[#080808] outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101010] disabled:opacity-60"
        >
          <span className="relative z-10 inline-flex items-center gap-2">
            {busy ? <MorphLoader size={10} className="bg-[#080808]" /> : null}
            {busy ? "Generating" : "Generate"}
          </span>
        </button>

        <div className="mt-6 border-t border-border pt-4">
          <span className="text-[0.75rem] text-muted-foreground">Variants</span>
          <ul className="mt-3 grid grid-cols-3 gap-2" aria-label="Variants">
            {VARIANTS.map((vr, i) => (
              <li key={`${round}-${vr.id}`}>
                <m.button
                  type="button"
                  onClick={() => setSel(i)}
                  aria-pressed={sel === i}
                  aria-label={`${vr.label}${phase === "winner" && i === 0 ? " (winner)" : ""}`}
                  initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
                  animate={{ clipPath: "inset(0 0 0% 0)" }}
                  transition={{ duration: 0.9, delay: i * 0.12, ease: L_EASE }}
                  className={`relative block aspect-[3/4] w-full overflow-hidden border transition-[border-color] duration-300 ${sel === i ? "border-[var(--lime)]" : "border-border hover:border-white/35"} ${busy ? "opacity-40" : ""}`}
                >
                  <AdArt kind={vr.art} className="size-full" />
                  {phase === "winner" && i === 0 ? (
                    <span className="absolute top-1 left-1 bg-[var(--lime)] px-1 py-px text-[0.5rem] font-medium text-[#080808]">Winner</span>
                  ) : null}
                </m.button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,11rem)] sm:p-5">
        <TiltCard maxTilt={3} className="relative min-h-[18rem] overflow-hidden border border-border">
          <m.div
            key={`${round}-${v.id}`}
            className="absolute inset-0"
            initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            transition={{ duration: 1, ease: L_EASE }}
          >
            <AdArt kind={v.art} className="size-full" />
          </m.div>
          <span className="absolute bottom-2 left-2 bg-black/60 px-1.5 py-0.5 text-[0.625rem] backdrop-blur-sm">{v.label}</span>
        </TiltCard>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between sm:justify-end" aria-live="polite">
            <span className="inline-flex items-center gap-2 border border-border px-3 py-1.5 text-[0.75rem]">
              {phase === "winner" ? <span className="size-1.5 rounded-full bg-[var(--lime)]" aria-hidden /> : <MorphLoader size={10} className="bg-[var(--lime)]" />}
              {pill}
            </span>
          </div>
          {(
            [
              ["CTR", `${v.ctr}%`, v.ctrS],
              ["ROAS", `${v.roas}x`, v.roasS],
              ["Spend", v.spend, v.spendS],
            ] as const
          ).map(([k, val, s]) => (
            <Rise key={k} y={12} className="border border-border bg-[#0b0b0b] p-3">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="text-[0.6875rem] text-muted-foreground">{k}</div>
                  <div className="mt-1 text-[1.5rem] font-light tracking-[-0.02em] tabular-nums">{val}</div>
                </div>
                <LazyChart key={`${round}-${v.id}-${k}`} kind="spark" data={toPts([...s])} label={`${k} trend for ${v.label}, example data`} className="h-10 w-20" />
              </div>
            </Rise>
          ))}
        </div>
      </div>
    </div>
  );
}
