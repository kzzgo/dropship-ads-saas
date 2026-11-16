"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import * as m from "motion/react-m";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { L_EASE } from "./motion";
import { Rise } from "./rise";
import { Illustrative } from "./section";
import { LineChart } from "./viz";
import { VARIANTS } from "./data";

type Phase = "generating" | "testing" | "winner";

/** Todo es simulado en cliente (sin llamadas): demuestra el flujo Generate → Testing → Winner con datos ilustrativos. */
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
  const pill = phase === "generating" ? "Generating..." : phase === "testing" ? "Testing..." : "Winner found";

  return (
    <div>
      <div className="grid rounded-[7px] border border-border bg-[#030303] lg:grid-cols-[minmax(0,209fr)_minmax(0,374fr)]">
        <div className="border-b border-border lg:border-r lg:border-b-0">
          <div className="p-4 pb-4">
            <span className="text-[0.8125rem]">Generate variations</span>
            <label className="mt-3 block">
              <span className="sr-only">Prompt</span>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                className="h-[91px] w-full resize-none rounded-[4px] border border-border bg-[#030303] p-3 text-[0.72rem] leading-[1.55] text-muted-foreground outline-none transition-colors duration-200 focus-visible:border-[var(--lime)]"
              />
            </label>
            <button
              type="button"
              onClick={generate}
              disabled={busy}
              className="ws-btn ws-btn--lime relative mt-3 inline-flex h-[31px] items-center gap-2 overflow-hidden rounded-[4px] bg-[var(--lime)] px-3.5 text-[0.72rem] font-medium text-[#000000] outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#030303] disabled:opacity-60"
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                {busy ? "Generating" : "Generate"}
                <ArrowRight className="size-3" aria-hidden />
              </span>
            </button>
          </div>
          <div className="border-t border-border p-4">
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
                    className={`relative block aspect-[77/83] w-full overflow-hidden rounded-[4px] border transition-[border-color] duration-300 ${sel === i ? "border-[var(--lime)]" : "border-border hover:border-white/35"} ${busy ? "opacity-40" : ""}`}
                  >
                    <Image src={vr.src} alt="" fill sizes="80px" className="object-cover" />
                    {phase === "winner" && i === 0 ? (
                      <span className="absolute top-1 left-1 rounded-[2px] bg-[var(--lime)] px-1 py-px text-[0.5rem] font-medium text-[#000000]">Winner</span>
                    ) : null}
                  </m.button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-4 p-4 pt-5 sm:grid-cols-[minmax(0,308fr)_minmax(0,172fr)]">
          <div className="relative min-h-[18rem] overflow-hidden rounded-[4px] border border-border sm:min-h-[278px]">
            <m.div
              key={`${round}-${v.id}`}
              className="absolute inset-0"
              initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
              animate={{ clipPath: "inset(0 0% 0 0)" }}
              transition={{ duration: 1, ease: L_EASE }}
            >
              <Image src={v.src} alt={`${v.label} ad preview`} fill sizes="(min-width:1024px) 310px, 90vw" className="object-cover" />
            </m.div>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex justify-start sm:justify-end" aria-live="polite">
              <span className="inline-flex items-center gap-2 rounded-[5px] border border-border px-3 py-1.5 text-[0.75rem]">
                <span className={`size-1.5 rounded-full bg-[var(--lime)] ${phase === "winner" ? "" : "animate-pulse"}`} aria-hidden />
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
              <Rise key={k} y={12} className="relative flex-1 rounded-[4px] bg-[#030303] px-3 py-2.5">
                <div className="text-[0.6875rem] text-muted-foreground">{k}</div>
                <div className="mt-1.5 text-[1.375rem] leading-none font-light tracking-[-0.02em] tabular-nums">{val}</div>
                <div className="absolute right-3 bottom-3 h-[26px] w-[56px]">
                  <LineChart key={`${round}-${v.id}-${k}`} data={[...s]} label={`${k} trend for ${v.label}, illustrative data`} stroke={1.25} className="size-full" />
                </div>
              </Rise>
            ))}
          </div>
        </div>
      </div>
      <Illustrative />
    </div>
  );
}
