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
    <section id="top" className="relative isolate overflow-hidden">
      <Intro
        className="pointer-events-none absolute top-[-6%] right-[-24%] -z-10 w-[min(120vw,720px)] opacity-70 md:top-[-4%] md:right-[-6%] md:w-[min(62vw,860px)] md:opacity-100"
        delay={0.3}
        duration={1.4}
        scale={0.92}
        y={0}
      >
        <FilamentSphere className="aspect-square w-full" />
      </Intro>
      <div className="relative mx-auto flex min-h-[min(100svh-4rem,860px)] w-(--ws-frame) flex-col justify-center pt-16 pb-24 md:pt-8">
        <TextReveal
          as="h1"
          immediate
          delay={0.15}
          stagger={0.15}
          duration={0.8}
          lines={["Find what sells.", "Make it yours."]}
          className="text-[clamp(2.75rem,8.2vw,7.25rem)] leading-[0.98] font-light tracking-[-0.045em] text-foreground"
        />
        <Intro delay={0.65} duration={0.6} y={16} className="mt-8 max-w-[26rem] text-[clamp(1rem,1.4vw,1.25rem)] leading-[1.5] text-muted-foreground">
          <p>Discover winning ads, track stores and launch creative tests.</p>
        </Intro>
        <Intro delay={0.95} duration={0.6} y={12} className="mt-10 flex flex-wrap items-center gap-3">
          <LimeLink href="/login">Start for free</LimeLink>
          <GhostLink href="#intelligence" play>
            Watch demo
          </GhostLink>
        </Intro>
        <Intro delay={1.4} duration={0.6} y={0} className="absolute bottom-8 left-0 hidden md:block">
          <a href="#intelligence" className="inline-flex items-center gap-3 text-[0.6875rem] text-muted-foreground transition-colors duration-200 hover:text-foreground">
            <span className="grid size-5 place-items-center rounded-full border border-border">
              <ArrowDown className="size-2.5" aria-hidden />
            </span>
            Scroll to explore
          </a>
        </Intro>
      </div>
    </section>
  );
}
