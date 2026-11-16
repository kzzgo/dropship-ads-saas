"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/** Cuenta hasta el valor (p. ej. «$482,930», «4.6x», «$1.41M») al entrar en viewport y cada vez que cambia. Reduced-motion: valor final. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [text, setText] = useState(value);

  useEffect(() => {
    const mt = /^([^\d-]*)([\d,]*\.?\d+)(.*)$/.exec(value);
    if (!mt || reduce || !seen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- valor final cuando no se anima
      setText(value);
      return;
    }
    const [, pre, num, suf] = mt;
    const target = parseFloat(num.replace(/,/g, ""));
    const dec = num.includes(".") ? num.split(".")[1].length : 0;
    const group = num.includes(",");
    const fmt = (n: number) => `${pre}${n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: group })}${suf}`;
    const ctl = animate(0, target, { duration: 1.2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setText(fmt(v)), onComplete: () => setText(value) });
    return () => ctl.stop();
  }, [value, seen, reduce]);

  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden>{text}</span>
    </span>
  );
}
