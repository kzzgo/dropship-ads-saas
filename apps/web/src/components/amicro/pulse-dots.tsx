/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
import { cn } from "@/lib/utils";

/** PulseDots de Amicro en CSS puro (`.pulse-dot` en globals.css): `currentColor`, tamaño en em, sin JS; estático con reduced-motion. */
export function PulseDots({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.2em] text-[0.4em]", className)} role="presentation" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="pulse-dot size-[1em] rounded-full bg-current" style={{ animationDelay: `${i * 0.16}s` }} />
      ))}
    </span>
  );
}
