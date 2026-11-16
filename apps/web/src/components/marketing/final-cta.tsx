import { TextReveal } from "@/components/amicro/text-reveal";
import { LimeLink } from "./cta";
import { Rise } from "./rise";

/**
 * Cierre compacto (no sale en la referencia): mismo lenguaje que las secciones (separador fino, titular ligero,
 * botón lima). Pricing (ancla del nav) integrado y discreto bajo el botón: Starter $49/mo, Pro $499/mo, USD.
 */
export function FinalCta() {
  return (
    <section id="pricing" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto grid w-(--ws-frame) items-center gap-x-10 gap-y-8 py-14 md:grid-cols-[minmax(0,1fr)_auto] lg:py-[60px]">
        <TextReveal
          lines={["Stop guessing.", "Start catching winners."]}
          className="text-[clamp(2.25rem,4.9vw,4.375rem)] leading-[0.98] font-light tracking-[-0.04em]"
        />
        <Rise delay={0.15} className="md:justify-self-end">
          <LimeLink href="/login" size="lg">Start catching winners</LimeLink>
          <p className="mt-3 text-[0.75rem] text-muted-foreground">
            Starter $49/mo · Pro $499/mo · USD
          </p>
        </Rise>
      </div>
    </section>
  );
}
