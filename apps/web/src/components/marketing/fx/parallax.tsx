"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motionAllowed, subscribeScroll } from "./scroll-driver";

const MAX = 40;

/** Parallax suave (translate3d, máx. 40 px). Sin efecto con reduced-motion o ?reveal=1. */
export function Parallax({
  speed = 24,
  className,
  children,
}: {
  speed?: number;
  className?: string;
  children: ReactNode;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i || !motionAllowed()) return;
    const amp = Math.min(MAX, Math.abs(speed));
    i.style.willChange = "transform";
    const off = subscribeScroll((vh) => {
      const r = o.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const t = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
      i.style.transform = `translate3d(0, ${(-t * amp).toFixed(2)}px, 0)`;
    });
    return () => {
      off();
      i.style.willChange = "";
      i.style.transform = "";
    };
  }, [speed]);

  return (
    <div ref={outer} className={className}>
      <div ref={inner}>{children}</div>
    </div>
  );
}
