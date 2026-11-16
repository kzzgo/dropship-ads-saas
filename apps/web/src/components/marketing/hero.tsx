import type { CSSProperties } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BRAND_TAGLINE } from "@/lib/brand";
import { PulseMark } from "@/components/layout/logo";
import { ParticleNetwork } from "@/components/marketing/particle-network";
import { Reveal } from "./fx/reveal";
import { BlurText } from "@/components/amicro/blur-text";
import { MagneticButton } from "@/components/amicro/magnetic-button";
import { Label, Display, Lede } from "./typography";

function SignalRadar() {
  return (
    <div className="ws-radar">
      <div className="ws-radar__glow" />
      <div className="ws-radar__rings" />
      <div className="ws-radar__sweep" />
      <div className="ws-radar__cross" />
      <span className="ws-radar__blip" style={{ "--x": "68%", "--y": "30%", "--d": "0s" } as CSSProperties} />
      <span className="ws-radar__blip" style={{ "--x": "61%", "--y": "63%", "--d": "2.3s" } as CSSProperties} />
      <span className="ws-radar__blip" style={{ "--x": "36%", "--y": "27%", "--d": "4.6s" } as CSSProperties} />
      <div className="ws-radar__mark">
        <PulseMark />
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-[clamp(4.5rem,10vw,7.5rem)] pb-[clamp(4rem,8vw,6rem)]">
      <ParticleNetwork />
      <div className="ws-vignette" aria-hidden="true" />
      <div className="relative mx-auto grid w-(--ws-frame) items-center gap-[clamp(2rem,5vw,4rem)] min-[921px]:grid-cols-[1.05fr_0.95fr]">
        <Reveal>
          <Label>Ad Library · Shopify · IA</Label>
          <Display className="max-[920px]:max-w-[18ch]">
            <BlurText text="La señal de los anuncios que ya están ganando." />
          </Display>
          <Lede>
            Explora Meta, TikTok y Google, valida con tu Shopify y genera el
            siguiente creative con IA — sin inventarte el ROAS del competidor.
          </Lede>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <MagneticButton>
              <Button variant="action" size="lg" className="h-11 px-5 text-[0.9375rem]" asChild>
                <Link href="/login">Empezar gratis</Link>
              </Button>
            </MagneticButton>
            <a
              href="#como"
              className="group/ghost inline-flex h-11 items-center gap-1.5 px-2.5 text-[0.9375rem] font-medium"
            >
              Ver cómo funciona{" "}
              <span
                className="inline-block transition-transform duration-200 motion-safe:group-hover/ghost:translate-x-1"
                aria-hidden="true"
              >
                →
              </span>
            </a>
          </div>
          <p className="mt-8 font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
            {BRAND_TAGLINE}
          </p>
        </Reveal>
        <Reveal className="mx-auto w-full max-w-[420px] max-[920px]:order-first min-[921px]:max-w-none">
          <div aria-hidden="true">
            <SignalRadar />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
