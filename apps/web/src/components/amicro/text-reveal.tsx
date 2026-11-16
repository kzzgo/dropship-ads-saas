/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import * as m from "motion/react-m";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * TextReveal de Amicro (línea a línea: cada línea sube desde una máscara) con un leve blur-in.
 * - `lines` = una entrada por línea del titular (respeta los saltos del brief).
 * - `as`: el texto real va en `sr-only` (el heading se lee completo) y la copia animada en `aria-hidden`.
 * - `immediate`: anima al montar (hero, con `delay`); si no, al entrar en viewport.
 * - Reduced-motion: texto estático.
 */
export function TextReveal({
  lines,
  as: Tag = "h2",
  className,
  lineClassName,
  duration = 0.8,
  stagger = 0.12,
  delay = 0,
  immediate = false,
}: {
  lines: string[];
  as?: "h1" | "h2" | "p";
  className?: string;
  lineClassName?: string;
  duration?: number;
  stagger?: number;
  delay?: number;
  immediate?: boolean;
}) {
  const reduce = useReducedMotion();
  const trigger = immediate
    ? { animate: "in" as const }
    : { whileInView: "in" as const, viewport: { once: true, margin: "0px 0px -12% 0px" } };
  return (
    <Tag className={className}>
      <span className="sr-only">{lines.join(" ")}</span>
      {reduce ? (
        <span aria-hidden className="block">
          {lines.map((line, i) => (
            <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
              <span className={cn("block", lineClassName)}>{line}</span>
            </span>
          ))}
        </span>
      ) : (
        // El disparador vive en el contenedor (no en cada línea): una línea desplazada 105 % dentro de su máscara
        // queda recortada y su propio observer nunca la vería entrar (bug: titular cortado).
        <m.span aria-hidden className="block" initial="out" {...trigger}>
          {lines.map((line, i) => (
            <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
              <m.span
                className={cn("ws-intro block", lineClassName)}
                variants={{
                  out: { y: "105%", opacity: 0, filter: "blur(6px)" },
                  in: {
                    y: "0%",
                    opacity: 1,
                    filter: "blur(0px)",
                    transition: { duration, delay: delay + i * stagger, ease: EASE },
                  },
                }}
              >
                {line}
              </m.span>
            </span>
          ))}
        </m.span>
      )}
    </Tag>
  );
}
