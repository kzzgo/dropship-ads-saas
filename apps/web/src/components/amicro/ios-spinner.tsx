/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
import { cn } from "@/lib/utils";

/**
 * IOSSpinner de Amicro: 12 radios con fade escalonado, en CSS puro (`currentColor`).
 * Con reduced-motion queda estático con degradé de opacidad (ver `.amicro-ios-tick`).
 */
export function IOSSpinner({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-block size-4 shrink-0", className)} role="presentation" aria-hidden>
      {Array.from({ length: 12 }).map((_, i) => (
        <span key={i} className="absolute inset-0" style={{ transform: `rotate(${i * 30}deg)` }}>
          <span
            className="amicro-ios-tick mx-auto block h-[28%] w-[8%] rounded-full bg-current"
            style={{ animationDelay: `${(i / 12).toFixed(3)}s`, ["--tick-o" as string]: (0.2 + (i / 12) * 0.8).toFixed(2) }}
          />
        </span>
      ))}
    </span>
  );
}
