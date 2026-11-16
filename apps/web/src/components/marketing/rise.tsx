"use client";

import type { ReactNode } from "react";
import * as m from "motion/react-m";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { L_DUR, L_EASE } from "./motion";

/**
 * Fade + subida (24 px por defecto) al entrar en viewport. SSR y reduced-motion: visible y estático.
 * `delay` permite el stagger (p. ej. paneles del dashboard).
 */
export function Rise({
  children,
  className,
  delay = 0,
  y = 24,
  duration = L_DUR.section,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <m.div
      className={`ws-intro ${className ?? ""}`}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration, delay, ease: L_EASE }}
    >
      {children}
    </m.div>
  );
}
