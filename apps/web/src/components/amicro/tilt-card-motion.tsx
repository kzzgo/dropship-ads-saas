/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import { useRef } from "react";
import { useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { TILT_BASE, type TiltProps } from "./tilt-card";

/** Parte con `motion` de TiltCard; se descarga con `import()` solo cuando el tilt está activo. */
export default function TiltCardMotion({ children, className, as: Tag = "div", maxTilt = 4 }: Omit<TiltProps, "disabled">) {
  const ref = useRef<HTMLElement>(null);

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { damping: 22, stiffness: 220, mass: 0.5 };
  const rotateX = useSpring(useTransform(py, [0, 1], [maxTilt, -maxTilt]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-maxTilt, maxTilt]), spring);
  const gx = useTransform(px, (v) => `${(v * 100).toFixed(1)}%`);
  const gy = useTransform(py, (v) => `${(v * 100).toFixed(1)}%`);
  const glare = useMotionTemplate`radial-gradient(260px circle at ${gx} ${gy}, oklch(1 0 0 / 0.08), transparent 70%)`;
  const glareOpacity = useSpring(0, { damping: 24, stiffness: 200 });

  const Comp = Tag === "article" ? m.article : m.div; // `m` (sin features): solo style con motion values
  return (
    <Comp
      ref={ref as never}
      onPointerMove={(e: React.PointerEvent) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        if (!r.width || !r.height) return;
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
        glareOpacity.set(1);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
        glareOpacity.set(0);
      }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={cn(TILT_BASE, className)}
    >
      <m.span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ background: glare, opacity: glareOpacity }}
      />
      {children}
    </Comp>
  );
}
