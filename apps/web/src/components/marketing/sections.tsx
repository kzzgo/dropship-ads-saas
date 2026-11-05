import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BRAND_NAME, BRAND_SUPPORT_EMAIL } from "@/lib/brand";
import { Fx } from "./fx/fx";
import { Reveal, Words } from "./fx/reveal";

const label =
  "ws-item font-mono text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase";
const section = "scroll-mt-20 py-[clamp(6rem,14vh,10rem)]";
const frame = "mx-auto w-full max-w-5xl px-6";
const h2 =
  "mt-4 max-w-[18rem] text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.1] font-medium tracking-[-0.03em]";

const PLANS = [
  {
    name: "Starter",
    price: "49",
    bullets: ["Ad Library básica", "1 tienda Shopify", "Colecciones limitadas", "Sin generador de creatives"],
    action: false,
  },
  {
    name: "Pro",
    price: "499",
    bullets: [
      "Ad Library completa",
      "Más lookups y colecciones",
      "Varias tiendas Shopify",
      "Creatives con tus keys",
    ],
    action: true,
  },
] as const;

export function Precios() {
  return (
    <section id="precios" className={section}>
      <Reveal className={frame}>
        <p className={label}>Precios</p>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {PLANS.map((p, n) => (
            <div key={p.name} className="ws-item" style={{ "--i": n + 1 } as React.CSSProperties}>
              <Fx as="div" clip size={420} className="ws-card flex h-full flex-col items-start p-[clamp(1.75rem,3.5vw,3rem)]">
                <span className="ws-line" aria-hidden="true" />
                <h2 className={h2.replace("mt-4 ", "")}>{p.name}</h2>
                <p className="mt-6 text-[clamp(2.75rem,6vw,4.25rem)] leading-none font-medium tracking-[-0.03em] tabular-nums">
                  {p.price} $
                  <span className="ml-2 text-base font-normal tracking-normal text-muted-foreground">
                    /mes · USD
                  </span>
                </p>
                <ul className="mt-8 flex max-w-xs flex-col gap-2 text-lg text-ink-secondary">
                  {p.bullets.map((b) => (
                    <li key={b} className="ws-bullet">
                      {b}
                    </li>
                  ))}
                </ul>
                <Fx magnetic={0.2} className="mt-10 rounded-lg">
                  <Button
                    variant={p.action ? "action" : "ghost"}
                    size="lg"
                    className="h-11 px-6 text-[0.9375rem]"
                    asChild
                  >
                    <Link href="/login?plan=waitlist">Elegir {p.name}</Link>
                  </Button>
                </Fx>
              </Fx>
            </div>
          ))}
        </div>
        <p className="ws-item mt-14" style={{ "--i": 3 } as React.CSSProperties}>
          <a
            href={`mailto:${BRAND_SUPPORT_EMAIL}?subject=Enterprise`}
            className="ws-arrow text-foreground underline-offset-4 hover:underline"
          >
            Enterprise <span aria-hidden="true">→</span>
          </a>
        </p>
      </Reveal>
    </section>
  );
}

export function CtaFooter() {
  return (
    <>
      <section id="cta" className={`${section} relative overflow-hidden text-center`}>
        <div className="ws-orb" aria-hidden="true" />
        <Reveal className={`${frame} relative flex flex-col items-center`}>
          <h2 className="max-w-[12ch] text-[clamp(2.5rem,7vw,5.5rem)] leading-[1.02] font-medium tracking-[-0.04em]">
            <Words text="Listo cuando tú lo estés." />
          </h2>
          <div className="ws-item mt-12 flex flex-wrap items-center justify-center gap-3" style={{ "--i": 5 } as React.CSSProperties}>
            <Fx magnetic={0.25} className="rounded-lg">
              <Button variant="action" size="lg" className="h-12 px-8 text-base" asChild>
                <Link href="/login">Empezar gratis</Link>
              </Button>
            </Fx>
            <Fx magnetic={0.2} className="rounded-lg">
              <Button variant="ghost" size="lg" className="h-12 px-8 text-base" asChild>
                <Link href="/login">Entrar</Link>
              </Button>
            </Fx>
          </div>
        </Reveal>
      </section>
      <footer className="pt-8 pb-11">
        <div className={`${frame} flex flex-wrap items-center justify-between gap-6 text-sm text-muted-foreground`}>
          <span>{BRAND_NAME}</span>
          <nav className="flex gap-5" aria-label="Pie">
            <a className="transition-colors hover:text-foreground" href={`mailto:${BRAND_SUPPORT_EMAIL}`}>
              Soporte
            </a>
            <a className="transition-colors hover:text-foreground" href={`mailto:${BRAND_SUPPORT_EMAIL}?subject=Legal`}>
              Legal
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
