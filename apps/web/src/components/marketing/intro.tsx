"use client";

import type { ReactNode } from "react";
import * as m from "motion/react-m";
import { L_EASE } from "./motion";

/** Entrada de montaje (opacidad + y/escala) para el intro del hero. Reduced-motion: la regla CSS `.ws-intro` lo deja estático. */
export function Intro({
  children,
  className = "",
  delay = 0,
  duration = 0.6,
  y = 16,
  scale = 1,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  scale?: number;
}) {
  return (
    <m.div
      className={`ws-intro ${className}`}
      initial={{ opacity: 0, y, scale }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration, delay, ease: L_EASE }}
    >
      {children}
    </m.div>
  );
}
