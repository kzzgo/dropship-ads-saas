import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";
import { PulseMark } from "@/components/layout/logo";
import { Fx } from "./fx/fx";
import { Reveal, Words } from "./fx/reveal";
import { HeroScrub } from "./fx/scroll-fx";
import { HeroWaves } from "./fx/hero-waves";
import { ParticleNetwork } from "./fx/particle-network";

export function Hero() {
  return (
    <div data-hero-wrap className="ws-hero-wrap">
    <section
      id="hero"
      className="ws-hero relative flex min-h-svh items-start overflow-hidden px-6 pt-[clamp(8rem,22vh,12rem)] pb-16 md:items-center md:pt-17"
    >
      <ParticleNetwork className="z-0" />
      <HeroWaves className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <HeroScrub className="relative z-1 mx-auto w-full max-w-5xl">
        <Reveal className="flex max-w-[34rem] flex-col items-start text-left">
          <PulseMark className="ws-item mb-8 h-8 w-9 text-foreground" />
          <h1 className="ws-h1 text-[clamp(3.75rem,11vw,8rem)] leading-[0.95] font-medium">
            <Words text={BRAND_NAME} />
          </h1>
          <p className="ws-sub mt-6 max-w-md text-[clamp(1.125rem,2.2vw,1.625rem)] leading-[1.3] tracking-[-0.01em] text-ink-secondary">
            <Words text={BRAND_TAGLINE} start={2} />
          </p>
          <div className="ws-item mt-10 flex flex-wrap items-center gap-3" style={{ "--i": 6 } as React.CSSProperties}>
            <Fx magnetic={0.22} className="rounded-lg">
              <Button variant="action" size="lg" className="h-11 px-6 text-[0.9375rem]" asChild>
                <Link href="/login">Empezar gratis</Link>
              </Button>
            </Fx>
            <Fx magnetic={0.18} className="rounded-lg">
              <Button variant="ghost" size="lg" className="ws-arrow h-11 px-6 text-[0.9375rem]" asChild>
                <Link href="#producto">
                  Ver ads <span aria-hidden="true">→</span>
                </Link>
              </Button>
            </Fx>
          </div>
          <p
            className="ws-item mt-8 font-mono text-[13px] tracking-[0.14em] text-muted-foreground uppercase"
            style={{ "--i": 8 } as React.CSSProperties}
          >
            Spy de ads · Shopify · Creatives con IA
          </p>
        </Reveal>
      </HeroScrub>
      <div className="ws-hint" aria-hidden="true">
        <span />
      </div>
    </section>
    </div>
  );
}
