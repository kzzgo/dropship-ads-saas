"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useInView } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { Pt } from "@/components/amicro/mono-charts";

/** recharts + mono charts se piden con `next/dynamic` (fuera del First Load) y solo al entrar en viewport. */
const Area = dynamic(() => import("@/components/amicro/mono-charts").then((m) => m.MonoAreaChart), { ssr: false });
const Spark = dynamic(() => import("@/components/amicro/mono-charts").then((m) => m.MonoSparkline), { ssr: false });
const Bars = dynamic(() => import("@/components/amicro/mono-charts").then((m) => m.MonoBars), { ssr: false });

type Kind = "area" | "spark" | "bars";

export function LazyChart({
  kind,
  data,
  label,
  className = "",
  fmt,
  color,
}: {
  kind: Kind;
  data: Pt[];
  label: string;
  className?: string;
  fmt?: (n: number) => string;
  color?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const reduce = useReducedMotion();
  const d = reduce ? 0 : undefined;
  return (
    <div ref={ref} role="img" aria-label={label} className={className}>
      {seen ? (
        kind === "area" ? (
          <Area data={data} fmt={fmt} color={color} duration={d ?? 1400} />
        ) : kind === "spark" ? (
          <Spark data={data} color={color} duration={d ?? 1100} />
        ) : (
          <Bars data={data} color={color} duration={d ?? 900} />
        )
      ) : null}
    </div>
  );
}

export const toPts = (v: number[], prefix = "") => v.map((y, i) => ({ x: `${prefix}${i + 1}`, y }));
