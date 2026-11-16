/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { useFinePointer, useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * Spotlight de Amicro (glow radial que sigue al cursor) en modo página completa:
 * blanco, muy sutil, con spring. Sin orbe ni trail. Off en pointer: coarse y reduced-motion.
 */
export function Spotlight({ size = 480 }: { size?: number }) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 140, damping: 24, mass: 0.6 });
  const y = useSpring(useMotionValue(0), { stiffness: 140, damping: 24, mass: 0.6 });
  const [active, setActive] = useState(false);
  const enabled = fine && !reduce;
  const background = useMotionTemplate`radial-gradient(${size}px circle at ${x}px ${y}px, oklch(1 0 0 / 0.07), transparent 65%)`;

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setActive(true);
    };
    const onLeave = () => setActive(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1]"
      style={{ background }}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 0.3 }}
    />
  );
}
