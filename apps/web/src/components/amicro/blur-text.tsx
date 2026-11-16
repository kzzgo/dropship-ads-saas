"use client";

import { Fragment, useLayoutEffect, useState } from "react";
import { motion } from "motion/react";
import { EASE } from "@/lib/motion";

/**
 * BlurText de Amicro (entrada por carácter con blur) adaptado a titulares:
 * - Agrupa por palabra (no parte palabras al envolver) y respeta `<br />` vía `lines`.
 * - SSR visible; tras montar se arma antes del primer paint solo si no hay reduced-motion.
 * - Lector de pantalla: el texto completo va en `aria-label`; los spans son decorativos.
 */
export function BlurText({
  text,
  className,
  duration = 0.35,
  stagger = 0.012,
  initialBlur = 8,
}: {
  text: string;
  className?: string;
  duration?: number;
  stagger?: number;
  initialBlur?: number;
}) {
  const [armed, setArmed] = useState(false);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- se arma antes del primer paint
    setArmed(true);
  }, []);

  const words = text.split(" ");
  let n = 0;
  return (
    <span aria-label={text} className={className}>
      {words.map((w, wi) => (
        <Fragment key={wi}>
        <span aria-hidden className="inline-block whitespace-nowrap">
          {Array.from(w).map((ch, ci) => {
            const i = n++;
            return (
              <motion.span
                key={ci}
                className="inline-block"
                initial={false}
                animate={armed ? "in" : "static"}
                variants={{
                  static: { opacity: 1, filter: "blur(0px)" },
                  in: {
                    opacity: [0, 1],
                    filter: [`blur(${initialBlur}px)`, "blur(0px)"],
                    transition: { duration, delay: i * stagger, ease: EASE },
                  },
                }}
              >
                {ch}
              </motion.span>
            );
          })}
        </span>
        {wi < words.length - 1 ? " " : null}
      </Fragment>
    ))}
    </span>
  );
}
