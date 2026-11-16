import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";

/**
 * Nav del brief: CATCHR (versales con tracking), Product · Ad Library · Intelligence · Pricing · Get started.
 * Product → Create & Test (el producto en acción); Pricing → línea de precios mínima en el CTA final.
 * Fade de entrada en CSS (500 ms), sin JS.
 */
const LINKS = [
  { href: "#create-test", label: "Product" },
  { href: "#ad-library", label: "Ad Library" },
  { href: "#intelligence", label: "Intelligence" },
  { href: "#pricing", label: "Pricing" },
];

export function MarketingNav({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="ws-nav sticky top-0 z-40 h-16 border-b border-transparent bg-[#080808]/60 backdrop-blur-md md:h-24">
      <div className="mx-auto grid h-full w-(--ws-frame) grid-cols-[1fr_auto] items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
        <a href="#top" aria-label={BRAND_NAME} className="text-[1.375rem] font-normal tracking-[0.14em] uppercase">
          {BRAND_NAME}
        </a>
        <nav className="hidden items-center gap-[30px] text-[0.875rem] text-muted-foreground md:flex" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="ws-navlink hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>
        <Link
          href={signedIn ? "/ads" : "/login"}
          className="ws-btn ws-btn--ghost group/g relative inline-flex h-[38px] items-center gap-2 justify-self-end overflow-hidden !rounded-md border border-white/25 px-3.5 text-[0.875rem] font-normal outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)]"
        >
          <span className="relative z-10">{signedIn ? "Open app" : "Get started"}</span>
          <ArrowRight className="relative z-10 size-3 transition-transform duration-300 group-hover/g:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </header>
  );
}
