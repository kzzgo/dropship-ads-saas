/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
"use client";

import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

const Ctx = createContext<{ id: string | null; set: (id: string | null) => void; group: string }>({ id: null, set: () => {}, group: "" });

/**
 * CardHover de Amicro (fondo compartido que se desliza entre cards con `layoutId`),
 * convertido en compuesto para aceptar NUESTRO contenido y layout (3 o 4 ítems, `<li>`, `<article>`…).
 * `CardHoverGroup` aporta el contexto; cada `CardHoverItem` pinta su propio elemento.
 */
export function CardHoverGroup({ children }: { children: ReactNode }) {
  const [id, set] = useState<string | null>(null);
  const group = useId();
  return (
    <Ctx.Provider value={{ id, set, group }}>
      {children}
    </Ctx.Provider>
  );
}

export function CardHoverItem({
  id,
  as: Tag = "div",
  className,
  children,
}: {
  id: string;
  as?: "div" | "article" | "li";
  className?: string;
  children: ReactNode;
}) {
  const { id: active, set, group } = useContext(Ctx);
  const reduce = useReducedMotion();
  const Comp = Tag;
  return (
    <Comp
      className={cn("relative", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && set(id)}
      onPointerLeave={() => set(null)}
      onFocusCapture={() => set(id)}
      onBlurCapture={() => set(null)}
    >
      <AnimatePresence>
        {active === id ? (
          <motion.span
            aria-hidden
            layoutId={reduce ? undefined : `card-hover-bg-${group}`}
            className="pointer-events-none absolute inset-0 -z-0 bg-foreground/[0.045]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          />
        ) : null}
      </AnimatePresence>
      <div className="relative">{children}</div>
    </Comp>
  );
}
