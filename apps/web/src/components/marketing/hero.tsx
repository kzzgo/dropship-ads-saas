import { ArrowDown } from "lucide-react";
import { TextReveal } from "@/components/amicro/text-reveal";
import { FilamentSphere } from "./filament-sphere";
import { GhostLink, LimeLink } from "./cta";
import { Intro } from "./intro";

/**
 * Hero del brief. Intro ~1,8 s (nav 500 ms por CSS; titular línea a línea 800 ms; texto 600 ms; CTAs tras el
 * titular; esfera se materializa con opacidad + escala). La esfera ocupa la derecha y va por detrás/por debajo
 * en móvil: no compite con el titular. «Watch demo» hace scroll a Intelligence (no hay vídeo de demo real).
 */
export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden border-b border-white/20 md:h-[579px]">
      {/* Retícula fina (ref.: línea horizontal y vertical que cruzan el foco) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden md:block">
        <div className="absolute top-[247px] right-0 left-[42%] h-px bg-gradient-to-r from-transparent via-white/[0.07] to-white/[0.04]" />
        <div className="absolute top-0 bottom-0 left-[71%] w-px bg-gradient-to-b from-white/[0.05] via-white/[0.07] to-transparent" />
        <div className="absolute top-[440px] left-[71%] h-24 w-[36vw] -translate-x-1/2 rounded-[50%] bg-white/[0.035] blur-2xl" />
      </div>
      <Intro
        className="pointer-events-none absolute top-[-6%] right-[-24%] -z-10 w-[min(120vw,720px)] opacity-70 md:top-[247px] md:right-auto md:left-[71%] md:w-[37.7vw] md:-translate-x-1/2 md:-translate-y-1/2 md:opacity-100"
        delay={0.3}
        duration={1.4}
        scale={0.96}
        y={0}
      >
        <FilamentSphere className="aspect-square w-full" />
      </Intro>
      <div className="relative mx-auto flex min-h-[min(100svh-4rem,860px)] w-(--ws-frame) flex-col justify-center pt-16 pb-24 md:block md:h-full md:min-h-0 md:py-0">
        <div className="md:absolute md:top-[91px] md:left-0">
          <TextReveal
            as="h1"
            immediate
            delay={0.15}
            stagger={0.15}
            duration={0.8}
            lines={["Find what sells.", "Make it yours."]}
            className="text-[clamp(2.75rem,6.6vw,5.95rem)] leading-[0.94] font-normal tracking-[-0.045em] text-foreground"
          />
          <Intro delay={0.65} duration={0.6} y={16} className="mt-[26px] text-[clamp(1rem,1.6vw,1.4375rem)] leading-[1.3] font-light text-muted-foreground">
            <p>
              Discover winning ads, track stores
              <br />
              and launch creative tests.
            </p>
          </Intro>
          <Intro delay={0.95} duration={0.6} y={12} className="mt-[38px] flex flex-wrap items-center gap-[21px]">
            <LimeLink href="/login" className="md:h-12 md:w-[157px] !rounded-md md:text-base">Start for free</LimeLink>
            <GhostLink href="#intelligence" play className="md:h-12 md:w-[159px] !rounded-md md:text-base">
              Watch demo
            </GhostLink>
          </Intro>
        </div>
        <Intro delay={1.4} duration={0.6} y={0} className="absolute bottom-[35px] left-0 hidden translate-y-1/2 md:block">
          <a href="#intelligence" className="inline-flex items-center gap-3 text-[0.8125rem] text-muted-foreground transition-colors duration-200 hover:text-foreground">
            <span className="grid size-6 place-items-center rounded-full border border-white/30">
              <ArrowDown className="size-3" aria-hidden />
            </span>
            Scroll to explore
          </a>
        </Intro>
      </div>
    </section>
  );
}
