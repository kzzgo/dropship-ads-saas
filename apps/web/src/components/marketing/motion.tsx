"use client";

import { LazyMotion } from "motion/react";
import type { ReactNode } from "react";

/** Ease del brief (cubic-bezier(0.22, 1, 0.36, 1)) y duraciones (s) para la landing. */
export const L_EASE = [0.22, 1, 0.36, 1] as const;
export const L_DUR = { micro: 0.2, hover: 0.3, text: 0.8, section: 0.9, complex: 1.2 } as const;

const features = () => import("motion/react").then((m) => m.domAnimation);

/** Carga las features de animación de `motion` en diferido; la landing usa `m.*` (no `motion.*`). */
export function LandingMotion({ children }: { children: ReactNode }) {
  return <LazyMotion features={features}>{children}</LazyMotion>;
}
