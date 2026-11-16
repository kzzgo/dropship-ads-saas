import { TextReveal } from "@/components/amicro/text-reveal";
import { BRAND_NAME, BRAND_SUPPORT_EMAIL } from "@/lib/brand";
import { LimeLink } from "./cta";
import { Rise } from "./rise";

/** 5.º bloque. Pricing (ancla del nav) = una línea mínima; precios del producto: Starter 49 $/mes, Pro 499 $/mes (USD). */
export function FinalCta() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto w-(--ws-frame) py-[clamp(5rem,12vw,10rem)]">
        <TextReveal
          lines={["Stop guessing.", "Start catching winners."]}
          className="text-[clamp(2.5rem,7.2vw,6.5rem)] leading-[1] font-light tracking-[-0.045em]"
        />
        <Rise delay={0.15} className="mt-8 max-w-[28rem] text-[clamp(1rem,1.3vw,1.2rem)] leading-[1.55] text-muted-foreground">
          <p>Everything you need to discover, create and test ads that perform.</p>
        </Rise>
        <Rise delay={0.25} className="mt-10">
          <LimeLink href="/login" size="lg">Start catching winners</LimeLink>
        </Rise>
        <Rise delay={0.35} className="mt-24 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t border-border pt-5 text-[0.75rem] text-muted-foreground">
          <p id="pricing" className="scroll-mt-24">
            Pricing — <span className="text-foreground">Starter $49/mo</span> · <span className="text-foreground">Pro $499/mo</span> · USD
          </p>
          <p className="flex gap-6">
            <a className="transition-colors duration-200 hover:text-foreground" href={`mailto:${BRAND_SUPPORT_EMAIL}`}>Support</a>
            <span>© 2026 {BRAND_NAME}</span>
          </p>
        </Rise>
      </div>
    </section>
  );
}
