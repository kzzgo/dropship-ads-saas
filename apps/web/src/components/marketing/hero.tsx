import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";
import { PulseMark } from "@/components/layout/logo";
import { Reveal } from "./fx/reveal";

export function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-svh flex-col items-center justify-center px-6 pt-17 pb-16 text-center"
    >
      {/* 2 anillos estáticos (spec §3), sin barrido ni blips */}
      <div className="ws-rings" aria-hidden="true" />
      <Reveal className="relative flex flex-col items-center">
        <PulseMark className="mb-8 h-8 w-9 text-foreground" />
        <h1 className="max-w-[12ch] text-[clamp(3.5rem,12vw,7.5rem)] leading-[0.95] font-medium tracking-[-0.04em]">
          {BRAND_NAME}
        </h1>
        <p className="mt-5 max-w-md text-[clamp(1.125rem,2.2vw,1.5rem)] leading-[1.35] tracking-[-0.01em] text-ink-secondary">
          {BRAND_TAGLINE}
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button variant="action" size="lg" className="h-11 px-6 text-[0.9375rem]" asChild>
            <Link href="/login">Empezar gratis</Link>
          </Button>
          <Button variant="ghost" size="lg" className="h-11 px-6 text-[0.9375rem]" asChild>
            <Link href="#producto">Ver ads</Link>
          </Button>
        </div>
        <p className="mt-8 font-mono text-[13px] tracking-[0.14em] text-muted-foreground uppercase">
          Spy de ads · Shopify · Creatives con IA
        </p>
      </Reveal>
    </section>
  );
}
