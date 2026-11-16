import { ArrowDown } from "lucide-react";
import { FilamentSphere } from "./filament-sphere";
import { GhostLink, LimeLink } from "./cta";
import { HeroMotion } from "./hero-motion";

const LINES = ["Know what works.", "Make it win."];

/**
 * Hero Convergence (dirección cinematográfica): pantalla completa, entorno negro; la luz es la interfaz.
 * El canvas 2D de filamentos ocupa todo el hero (los hilos entran desde los bordes y convergen en la esfera, con
 * punto lima en el foco). El texto vive a la izquierda. La orquestación (entrada + scroll) está en `HeroMotion`.
 * El titular usa máscara vertical línea a línea (`overflow-hidden` + `[data-hl]`); el SSR ya es el estado final
 * para reduced-motion. «Watch demo» hace scroll a Intelligence (no hay vídeo de demo real).
 */
export function Hero() {
  return (
    <HeroMotion className="ws-hero relative isolate min-h-[max(640px,100svh)] overflow-hidden">
      <div aria-hidden className="ws-stage pointer-events-none absolute inset-0 -z-10">
        <FilamentSphere className="size-full" />
      </div>
      <div className="relative mx-auto h-full min-h-[inherit] w-(--ws-frame)">
        <div
          data-parallax
          className="flex min-h-[max(640px,100svh)] flex-col justify-center pt-24 pb-28 md:absolute md:inset-x-0 md:top-0 md:block md:min-h-0 md:pt-[calc(max(640px,100svh)*0.3)] md:pb-0"
        >
          <h1 className="text-[clamp(2.75rem,6.9vw,6.4rem)] leading-[1.06] font-light tracking-[-0.045em] text-white">
            {LINES.map((line) => (
              <span key={line} className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
                <span data-hl className="block">
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p data-h="copy" className="mt-[clamp(1.5rem,4.2vh,3.5rem)] text-[clamp(1rem,1.55vw,1.4rem)] leading-[1.35] font-light text-white/70">
            Discover winning ads, track stores
            <br />
            and test creatives.
          </p>
          <div data-h="cta" className="mt-[clamp(2rem,6.5vh,5.5rem)] flex flex-wrap items-center gap-4">
            <LimeLink href="/login" className="h-12 min-w-[160px] !rounded-[5px] text-[0.9375rem] md:h-14 md:min-w-[200px]">
              Start for free
            </LimeLink>
            <GhostLink href="#intelligence" play className="h-12 min-w-[150px] !rounded-[5px] text-[0.9375rem] md:h-14 md:min-w-[178px]">
              Watch demo
            </GhostLink>
          </div>
        </div>
        <div data-h="hint" className="absolute bottom-[6vh] left-0 hidden md:block">
          <a href="#intelligence" className="inline-flex items-center gap-3 text-[0.8125rem] text-white/60 transition-colors duration-200 hover:text-white">
            <span className="grid size-6 place-items-center rounded-full border border-white/30">
              <ArrowDown className="size-3" aria-hidden />
            </span>
            Scroll to explore
          </a>
        </div>
      </div>
    </HeroMotion>
  );
}
