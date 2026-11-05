import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BRAND_TAGLINE } from "@/lib/brand";
import { ParticleNetwork } from "@/components/marketing/particle-network";
import { Reveal } from "./fx/reveal";
import { Label, Display, Lede } from "./typography";

function SignalRadar() {
  return (
    <div className="relative mx-auto aspect-square max-w-[520px]">
      <div className="ws-signal-glow absolute inset-[12%] rounded-full bg-[radial-gradient(circle,oklch(1_0_0/0.22)_0%,oklch(1_0_0/0.04)_40%,transparent_70%)] blur-[20px]" />
      <svg
        className="relative z-1 size-full"
        viewBox="0 0 480 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="ws-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="white" stopOpacity="0.28" />
            <stop offset="45%" stopColor="white" stopOpacity="0.06" />
            <stop offset="100%" stopColor="black" stopOpacity="0" />
          </radialGradient>
          <filter id="ws-soft-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx="240" cy="240" r="210" fill="url(#ws-core)" />
        <circle className="ws-ring ws-r1" cx="240" cy="240" r="196" stroke="white" strokeOpacity="0.1" strokeWidth="1" />
        <circle className="ws-ring ws-r2" cx="240" cy="240" r="156" stroke="white" strokeOpacity="0.16" strokeWidth="1" />
        <circle className="ws-ring ws-r3" cx="240" cy="240" r="116" stroke="white" strokeOpacity="0.24" strokeWidth="1.25" />
        <circle className="ws-ring ws-r4" cx="240" cy="240" r="76" stroke="white" strokeOpacity="0.38" strokeWidth="1.5" />
        <g transform="translate(240 240)">
          <g className="ws-sweep">
            <path d="M0 0 L0 -196 A196 196 0 0 1 138.5 -138.5 Z" fill="url(#ws-core)" opacity="0.55" />
          </g>
        </g>
        <g className="stroke-foreground" strokeLinecap="round" filter="url(#ws-soft-glow)">
          <path className="ws-arc" d="M240 132 C 312 132 360 182 360 240 C 360 298 312 348 240 348" strokeWidth="1.5" strokeOpacity="0.55" fill="none" />
          <path className="ws-arc ws-a2" d="M240 168 C 288 168 320 200 320 240 C 320 280 288 312 240 312" strokeWidth="2" strokeOpacity="0.75" fill="none" />
          <path className="ws-arc ws-a3" d="M240 200 C 264 200 280 216 280 240 C 280 264 264 280 240 280" strokeWidth="2.75" strokeOpacity="0.95" fill="none" />
          <line x1="240" y1="156" x2="240" y2="324" strokeWidth="4" strokeOpacity="0.92" />
        </g>
        <g stroke="white" strokeOpacity="0.18" strokeWidth="1">
          <line x1="108" y1="240" x2="132" y2="240" />
          <line x1="348" y1="240" x2="372" y2="240" />
          <line x1="240" y1="88" x2="240" y2="112" />
          <line x1="240" y1="368" x2="240" y2="392" />
        </g>
        <circle className="ws-blip fill-foreground" cx="318" cy="168" r="3" />
        <circle className="ws-blip ws-b2 fill-foreground" cx="292" cy="286" r="2.5" />
        <circle className="ws-blip ws-b3 fill-foreground" cx="196" cy="150" r="2" />
      </svg>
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
            La señal de los anuncios que ya están ganando.
          </Display>
          <Lede>
            Explora Meta, TikTok y Google, valida con tu Shopify y genera el
            siguiente creative con IA — sin inventarte el ROAS del competidor.
          </Lede>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button variant="action" size="lg" className="h-11 px-5 text-[0.9375rem]" asChild>
              <Link href="/login">Empezar gratis</Link>
            </Button>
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
