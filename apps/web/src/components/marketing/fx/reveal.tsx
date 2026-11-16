"use client";

import type { ElementType, ReactNode } from "react";
import { ScrollReveal } from "@/components/amicro/scroll-reveal";

/** Reveal de la landing: delega en el `scroll-reveal` de Amicro (ver allí el contrato SSR/reduced-motion). */
export function Reveal(props: { as?: ElementType; className?: string; children: ReactNode }) {
  return <ScrollReveal {...props} />;
}
