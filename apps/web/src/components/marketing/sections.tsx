import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BRAND_NAME, BRAND_SUPPORT_EMAIL } from "@/lib/brand";
import { Reveal } from "./fx/reveal";

const label =
  "font-mono text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase";
const section = "scroll-mt-20 py-[clamp(6rem,14vh,10rem)]";
const frame = "mx-auto w-full max-w-5xl px-6";
const h2 =
  "mt-4 max-w-[18rem] text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.1] font-medium tracking-[-0.03em]";

const PILLARS = [
  ["Detecta", "Señales de Meta, TikTok y Google antes de que se saturen."],
  ["Decide", "Score, duración y variantes en una sola vista."],
  ["Actúa", "Guarda el ad, conecta Shopify y genera creatives."],
] as const;

export function Producto() {
  return (
    <section id="producto" className={section}>
      <Reveal className={frame}>
        <p className={label}>Qué hace</p>
        <div className="mt-12 grid gap-[clamp(2rem,4vw,4rem)] md:grid-cols-3">
          {PILLARS.map(([title, body]) => (
            <div key={title}>
              <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.1] font-medium tracking-[-0.03em]">
                {title}
              </h2>
              <p className="mt-4 max-w-xs text-lg leading-normal text-ink-secondary">
                {body}
              </p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

const PLANS = [
  {
    name: "Starter",
    price: "49",
    bullets: ["Ad Library con proxies de duración y variantes", "1 tienda Shopify"],
    action: false,
  },
  {
    name: "Pro",
    price: "89",
    bullets: ["Más lookups y colecciones", "Generador de creatives con tus keys"],
    action: true,
  },
] as const;

export function Precios() {
  return (
    <section id="precios" className={section}>
      <Reveal className={frame}>
        <p className={label}>Precios</p>
        <div className="mt-12 grid gap-[clamp(3rem,6vw,5rem)] md:grid-cols-2">
          {PLANS.map((p) => (
            <div key={p.name} className="flex flex-col items-start">
              <h2 className={h2.replace("mt-4 ", "")}>{p.name}</h2>
              <p className="mt-6 text-[clamp(2rem,5vw,3rem)] leading-none font-medium tracking-[-0.02em] tabular-nums">
                {p.price} $
                <span className="ml-2 text-base font-normal tracking-normal text-muted-foreground">
                  /mes · orientativo
                </span>
              </p>
              <ul className="mt-6 flex max-w-xs flex-col gap-1.5 text-lg text-ink-secondary">
                {p.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              {p.action ? (
                <Button variant="action" size="lg" className="mt-8 h-11 px-6 text-[0.9375rem]" asChild>
                  <Link href="/login?plan=waitlist">Elegir Pro</Link>
                </Button>
              ) : (
                <Button variant="ghost" size="lg" className="mt-8 h-11 px-6 text-[0.9375rem]" asChild>
                  <Link href="/login?plan=waitlist">Elegir Starter</Link>
                </Button>
              )}
            </div>
          ))}
        </div>
        <p className="mt-14">
          <a
            href={`mailto:${BRAND_SUPPORT_EMAIL}?subject=Enterprise`}
            className="text-foreground underline-offset-4 hover:underline"
          >
            Enterprise →
          </a>
        </p>
      </Reveal>
    </section>
  );
}

export function CtaFooter() {
  return (
    <>
      <section id="cta" className={`${section} text-center`}>
        <Reveal className={`${frame} flex flex-col items-center`}>
          <h2 className="max-w-[14ch] text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.1] font-medium tracking-[-0.03em]">
            Listo cuando tú lo estés.
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button variant="action" size="lg" className="h-11 px-6 text-[0.9375rem]" asChild>
              <Link href="/login">Empezar gratis</Link>
            </Button>
            <Button variant="ghost" size="lg" className="h-11 px-6 text-[0.9375rem]" asChild>
              <Link href="/login">Entrar</Link>
            </Button>
          </div>
        </Reveal>
      </section>
      <footer className="pt-8 pb-11">
        <div className={`${frame} flex flex-wrap items-center justify-between gap-6 text-sm text-muted-foreground`}>
          <span>{BRAND_NAME}</span>
          <nav className="flex gap-5" aria-label="Pie">
            <a className="hover:text-foreground" href={`mailto:${BRAND_SUPPORT_EMAIL}`}>
              Soporte
            </a>
            <a className="hover:text-foreground" href={`mailto:${BRAND_SUPPORT_EMAIL}?subject=Legal`}>
              Legal
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
