import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BRAND_NAME, BRAND_SUPPORT_EMAIL, BRAND_TAGLINE } from "@/lib/brand";
import { PulseMark } from "@/components/layout/logo";
import { Reveal } from "./fx/reveal";
import { TiltCard } from "@/components/amicro/tilt-card";
import { CardHoverGroup, CardHoverItem } from "@/components/amicro/card-hover";
import { MagneticButton } from "@/components/amicro/magnetic-button";
import { Display, H2, Label, Lede } from "./typography";

const frame = "mx-auto w-(--ws-frame)";
const section = "scroll-mt-20 py-[clamp(6rem,14vw,10rem)]";

export function Marquee() {
  const item = (
    <div className="px-6 font-mono text-[0.8125rem] tracking-[0.22em] whitespace-nowrap text-muted-foreground uppercase">
      {["Meta", "TikTok", "Google", "Shopify", "Claude", "kie.ai", "Ad Library"].map(
        (t) => (
          <span key={t}>
            {t}
            <span className="mx-2.5 text-foreground/30">·</span>
          </span>
        ),
      )}
    </div>
  );
  return (
    <div
      className="overflow-hidden border-y border-border bg-canvas py-[1.1rem]"
      aria-hidden="true"
    >
      <div className="ws-marquee-track">
        {item}
        {item}
      </div>
    </div>
  );
}

export function WhatItDoes() {
  return (
    <section className={section} id="producto">
      <Reveal className={`${frame} grid items-start gap-[clamp(2rem,5vw,5rem)] min-[821px]:grid-cols-[1fr_1.1fr]`}>
        <div>
          <Label>Qué hace</Label>
          <H2>
            Señal accionable.
            <br />
            No ROAS ajeno.
          </H2>
        </div>
        <div>
          <Lede className="max-w-152">
            Para dropshippers y operadores ecom en UE/UK que ya pierden horas en
            Meta, TikTok y Google. {BRAND_NAME} prioriza duración, variantes y
            reach DSA, conecta tu tienda para ver qué se parece a lo que ya
            vende, y genera creatives con tus propias API keys. No prometemos el
            ROAS del competidor: te damos la señal y la validación.
          </Lede>
        </div>
      </Reveal>
    </section>
  );
}

export function Benefits() {
  return (
    <section className="pt-[clamp(3rem,6vw,5rem)] pb-0">
      <div className={frame}>
        <Reveal className="grid border-y border-border min-[821px]:grid-cols-3">
          <CardHoverGroup>
          {[
            { n: "01", t: "Señal, no scroll infinito", p: <>Filtra por días activos, variantes y reach UE/UK. Guarda marcas y creatives en colecciones.</> },
            { n: "02", t: "Tu tienda como verdad", p: <>Conecta Shopify y cruza lo que espías con pedidos, AOV y productos reales.</> },
            { n: "03", t: "Del winner al siguiente ad", p: <>Genera statics y vídeo con Claude + kie.ai usando <strong className="font-semibold">tus</strong> API keys.</> },
          ].map((b) => (
            <CardHoverItem
              key={b.n}
              id={b.n}
              as="article"
              className="border-b border-border px-6 pt-9 pb-10 last:border-b-0 min-[821px]:border-r min-[821px]:border-b-0 min-[821px]:last:border-r-0"
            >
              <span className="font-mono text-xs tracking-[0.14em] text-muted-foreground">{b.n}</span>
              <h3 className="mt-[1.1rem] mb-3 text-xl font-medium tracking-[-0.02em]">{b.t}</h3>
              <p className="max-w-[28ch] text-[0.975rem] text-muted-foreground">{b.p}</p>
            </CardHoverItem>
          ))}
          </CardHoverGroup>
        </Reveal>
      </div>
    </section>
  );
}

const STEPS = [
  {
    n: "01",
    t: "Explorar",
    p: "Meta, TikTok y Google Ad Library con proxies de tracción visibles de un vistazo.",
    art: (
      <>
        <circle cx="60" cy="40" r="28" strokeOpacity=".14" />
        <circle cx="60" cy="40" r="16" strokeOpacity=".28" />
        <circle cx="60" cy="40" r="4" className="fill-foreground" stroke="none" />
        <path d="M60 12 v8 M60 60 v8 M28 40 h8 M84 40 h8" strokeOpacity=".35" />
      </>
    ),
  },
  {
    n: "02",
    t: "Filtrar",
    p: "Días activos, variantes, reach DSA UE/UK. Guarda lo que importa en colecciones.",
    art: (
      <>
        <rect x="24" y="22" width="72" height="10" rx="2" strokeOpacity=".2" />
        <rect x="24" y="38" width="52" height="10" rx="2" className="fill-foreground/85" stroke="none" />
        <rect x="24" y="54" width="64" height="10" rx="2" strokeOpacity=".2" />
        <circle cx="84" cy="43" r="5" className="fill-foreground" stroke="none" />
      </>
    ),
  },
  {
    n: "03",
    t: "Cruzar",
    p: "Conecta Shopify y valida contra pedidos, AOV y catálogo real.",
    art: (
      <>
        <path d="M30 55 L50 30 L70 48 L90 22" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {[[30, 55], [50, 30], [70, 48], [90, 22]].map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r="3" className="fill-foreground" stroke="none" />
        ))}
      </>
    ),
  },
  {
    n: "04",
    t: "Generar",
    p: "Brief listo → statics y vídeo con Claude + kie.ai (BYO keys).",
    art: (
      <>
        <rect x="36" y="18" width="48" height="44" rx="4" strokeOpacity=".28" />
        <path d="M48 40 h24 M60 28 v24" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="84" cy="58" r="10" strokeOpacity=".4" />
        <path d="M80 58 h8 M84 54 v8" strokeWidth="1.25" />
      </>
    ),
  },
];

export function HowItWorks() {
  return (
    <section className={section} id="como">
      <div className={frame}>
        <Reveal className="mb-12 max-w-[22ch]">
          <Label>Cómo trabajamos</Label>
          <H2>Del Ad Library al creative, en cuatro pasos.</H2>
        </Reveal>
        <Reveal
          as="ol"
          className="grid list-none overflow-hidden rounded-lg border border-border p-0 max-[560px]:grid-cols-1 max-[920px]:grid-cols-2 min-[921px]:grid-cols-4"
        >
          <CardHoverGroup>
          {STEPS.map((s) => (
            <CardHoverItem
              key={s.n}
              id={s.n}
              as="li"
              className="border-r border-b border-border bg-[linear-gradient(180deg,oklch(1_0_0/0.03)_0%,transparent_55%)] px-[1.35rem] pt-7 pb-8 max-[560px]:border-r-0 min-[921px]:border-b-0 min-[921px]:last:border-r-0 max-[920px]:nth-2:border-r-0 max-[920px]:nth-3:border-b-0 max-[920px]:nth-4:border-b-0 max-[920px]:nth-4:border-r-0 max-[560px]:last:border-b-0"
            >
              <div className="mb-5 h-20 opacity-90" aria-hidden="true">
                <svg
                  className="size-full stroke-foreground"
                  viewBox="0 0 120 80"
                  fill="none"
                >
                  {s.art}
                </svg>
              </div>
              <span className="font-mono text-xs tracking-[0.16em] text-muted-foreground">{s.n}</span>
              <h3 className="mt-2.5 mb-2 text-[1.2rem] font-medium tracking-[-0.02em]">{s.t}</h3>
              <p className="text-[0.925rem] text-muted-foreground">{s.p}</p>
            </CardHoverItem>
          ))}
          </CardHoverGroup>
        </Reveal>
      </div>
    </section>
  );
}

export function WhyUs() {
  return (
    <>
      <hr className={`${frame} h-px border-0 bg-border`} />
      <section className={section}>
        <div className={frame}>
          <Reveal className="text-center">
            <Label>Por qué {BRAND_NAME}</Label>
            <H2 className="mx-auto">Spy + store + creatives, en un solo flujo.</H2>
            <Lede className="mx-auto max-w-152">
              TrendTrack te muestra el mercado. {BRAND_NAME} te ayuda a decidir qué
              testear mañana: señal pública, datos de tu tienda y un brief listo
              para generar.
            </Lede>
            <div className="mt-14 grid gap-6 text-left min-[821px]:grid-cols-3">
              {[
                ["01 · Proxy", "Días activos, variantes y reach DSA — no el ROAS del competidor."],
                ["02 · Shopify", "Tu tienda como verdad: pedidos, AOV y catálogo cruzados con la señal."],
                ["03 · BYO keys", "Claude + kie.ai con tus propias API keys, en tu workspace."],
              ].map(([l, p]) => (
                <TiltCard key={l} className="glass rounded-2xl px-5 py-6 hover:border-glass-border-hover">
                  <Label>{l}</Label>
                  <p className="mt-3.5 text-[0.975rem] text-ink-secondary">{p}</p>
                </TiltCard>
              ))}
            </div>
            <p className="mt-16 font-mono text-[clamp(1.25rem,2.8vw,2rem)] tracking-[0.28em] text-foreground">
              SEÑAL, NO TEATRO.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}

const ADS = [
  { chip: "Meta", reach: "53,4M reach", spend: "€ 480,2K", av: "P", name: "Pawaviva", rank: "#2/7", sub: "7 ads activos · 164,7M", days: "112 días", range: "24 ene 2026 – Hoy", dup: "1 279", copy: "Convierte a tu amigo peludo en un regalo inolvidable para estas fiestas.", domain: "pawaviva.com", head: "Regalo de Navidad para amantes de mascotas", cta: "Comprar", hot: false },
  { chip: "TikTok", reach: "40,8M reach", spend: "€ 448,3K", av: "R", name: "Ryze Superfoods", rank: "#6/7", sub: "4 ads activos · 98,2M", days: "47 días", range: "12 mar 2026 – Hoy", dup: "590", copy: "Looking for a coffee that doesn’t crash? Our mushroom blend…", domain: "ryzesuperfoods.com", head: "Obsessed With Your Morning?", cta: "Comprar", hot: true },
  { chip: "Google", reach: "46,0M reach", spend: "€ 431,7K", av: "Z", name: "Zalando", rank: "#12/65", sub: "38 ads activos · 210M", days: "37 días", range: "01 feb 2026 – Hoy", dup: "101", copy: "Un chute de serotonina en un outfit. Nueva colección.", domain: "zalando.es", head: "Zalando — outfit de temporada", cta: "Más info", hot: false },
  { chip: "Meta", reach: "48,2M reach", spend: "€ 433,9K", av: "R", name: "Royal Kingdom", rank: "#83/337", sub: "22 ads activos · 180M", days: "27 días", range: "18 mar 2026 – Hoy", dup: "20", copy: "Sin anuncios. Construye tu reino y conquista el tablero.", domain: "itunes.apple.com", head: "Sin ADS y GRATIS", cta: "Jugar", hot: true },
];

export function Signals() {
  return (
    <section className={section} id="senales">
      <div className={frame}>
        <Reveal className="mb-11 max-w-xl">
          <Label>Señales</Label>
          <H2>Así se ve una señal en {BRAND_NAME}.</H2>
          <Lede>
            Mock de UI — métricas de ejemplo como chrome del producto. Proxies
            públicos, no ROAS real.
          </Lede>
        </Reveal>
        <Reveal className="grid gap-4 max-[560px]:grid-cols-1 max-[1100px]:grid-cols-2 min-[1101px]:grid-cols-4">
          {ADS.map((a, i) => (
            <TiltCard
              key={a.name}
              as="article"
              maxTilt={3}
              className="flex flex-col overflow-hidden rounded-xl border border-border bg-card hover:border-border-strong"
            >
              <div className="px-3.5 pt-3.5 pb-2.5">
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {[a.chip, a.reach, a.spend].map((c, j) => (
                    <span
                      key={c}
                      className={`rounded-[0.3rem] border border-border bg-popover px-1.5 py-0.5 font-mono text-[0.625rem] tracking-[0.04em] text-muted-foreground ${j ? "tabular" : ""}`}
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <div className="mb-2 flex items-center gap-2">
                  <div className="grid size-7 shrink-0 place-items-center rounded-md border border-border bg-popover text-[0.7rem] font-semibold">
                    {a.av}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[0.8125rem] font-semibold tracking-[-0.01em]">
                      {a.name} <span className="text-[0.6875rem] font-normal text-muted-foreground">{a.rank}</span>
                    </div>
                    <div className="text-[0.6875rem] text-muted-foreground">{a.sub}</div>
                  </div>
                </div>
                <div className="my-1.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-success shadow-[0_0_8px_oklch(0.7227_0.192_149.58/0.45)]" />
                  <span className="tabular">{a.days}</span>
                </div>
                <div className="mb-2 flex justify-between gap-2 text-[0.6875rem] text-muted-foreground">
                  <span>{a.range}</span>
                  <span><b className="tabular font-medium">{a.dup}</b> duplicados</span>
                </div>
                <p className="line-clamp-2 text-xs leading-[1.4] text-ink-secondary">{a.copy}</p>
              </div>
              <div className={`ws-media-${i + 1} relative mx-3.5 my-1.5 grid aspect-[16/10] place-items-center overflow-hidden rounded-md border border-border`}>
                <span className="grid size-9 place-items-center rounded-full border border-foreground/25 bg-foreground/10 pl-0.5 text-[0.7rem] backdrop-blur-sm" aria-hidden="true">▶</span>
              </div>
              <div className="mt-auto border-t border-border px-3.5 pt-2 pb-2.5">
                <div className="mb-1 text-[0.625rem] tracking-[0.02em] text-muted-foreground">{a.domain}</div>
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1 truncate text-xs font-medium">{a.head}</div>
                  <span className="shrink-0 rounded-[0.3rem] border border-border-strong px-1.5 py-1 text-[0.625rem] font-semibold">{a.cta}</span>
                </div>
              </div>
              <button
                type="button"
                className={`w-full border-t border-border px-3.5 py-3 text-left text-xs font-medium transition-[filter] duration-150 hover:bg-action hover:text-action-foreground ${a.hot ? "bg-action text-action-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.45)]" : "bg-popover text-foreground"}`}
              >
                {a.hot ? "Guardado" : "Guardar en favoritos"}
              </button>
            </TiltCard>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function Pricing() {
  return (
    <section className={section} id="precios">
      <Reveal className={frame}>
        <Label>Precios</Label>
        <H2 className="mt-4">Planes para operadores, no para enterprise.</H2>
        <p className="mt-5 mb-10 max-w-176 text-base text-muted-foreground">
          Publicaremos Starter / Pro / Business alineados al mercado de spy tools
          (~49 / 89 / 159 $/mes de referencia pública) — con Shopify e IA
          incluidos donde aporten valor. Sin precios fijados aún.
        </p>
        <div className="grid gap-4 min-[821px]:grid-cols-3">
          {[
            ["01", "Starter", "Para validar el flujo: Ad Library + proxies + 1 tienda Shopify."],
            ["02", "Pro", "Más lookups, colecciones y generador de creatives con tus keys."],
            ["03", "Business", "Equipos, asientos extra y límites pensados para escalar el spy."],
          ].map(([n, t, p]) => (
            <TiltCard key={n} as="article" maxTilt={3} className="flex min-h-48 flex-col rounded-lg border border-border bg-canvas px-6 py-7 hover:border-border-strong">
              <Label>{n}</Label>
              <h3 className="mt-4 mb-2.5 text-[1.35rem] font-medium tracking-[-0.02em]">{t}</h3>
              <p className="flex-1 text-[0.95rem] text-muted-foreground">{p}</p>
              <span className="mt-6 font-mono text-[0.6875rem] tracking-[0.14em] text-ink-secondary uppercase">Próximamente</span>
            </TiltCard>
          ))}
        </div>
        <div className="mt-8">
          <Button variant="outline" size="lg" className="h-11 px-5 text-[0.9375rem]" asChild>
            <Link href="/login?plan=waitlist">Avísame cuando abramos cupos</Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

const FAQS = [
  ["¿Veo el ROAS de mis competidores?", "No. Nadie fuera de su ad account lo ve. Usamos proxies públicos (días activos, variantes, reach DSA en UE/UK)."],
  ["¿Es legal?", "Priorizamos fuentes oficiales (Ad Library API UE/UK) y la conexión OAuth a tu Shopify / tus cuentas. Etiquetamos estimaciones como estimaciones."],
  ["¿Necesito daros las API keys de Claude o kie.ai?", "Las guardas tú en tu cuenta; las usamos solo para generar en tu workspace."],
  ["¿Sirve si vendo fuera de la UE?", "El MVP de datos ads está optimizado para UE/UK; el resto del flujo (Shopify + generador) aplica igual."],
];

export function Faq() {
  return (
    <section className={section} id="faq">
      <div className={frame}>
        <Reveal className="mb-10">
          <Label>FAQ</Label>
          <H2>Preguntas precisas.</H2>
        </Reveal>
        <Reveal className="border-t border-border">
          {FAQS.map(([q, a], i) => (
            <details key={q} className="ws-faq border-b border-border" open={i === 0}>
              <summary className="flex cursor-pointer justify-between gap-4 py-[1.35rem] text-[1.05rem] font-medium tracking-[-0.015em]">
                {q}
              </summary>
              <p className="mb-[1.35rem] max-w-208 text-[0.975rem] text-muted-foreground">{a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section
      className="scroll-mt-20 relative overflow-hidden border-t border-border px-(--ws-gutter) py-[clamp(7rem,16vw,11rem)] text-center"
      id="empezar"
    >
      <div
        className="pointer-events-none absolute -top-[20%] left-1/2 h-[420px] w-[min(900px,110vw)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_50%_0%,oklch(1_0_0/0.16)_0%,oklch(1_0_0/0.04)_35%,transparent_70%)]"
        aria-hidden="true"
      />
      <Reveal as="span" className="inline-block">
        <Label>Empezar</Label>
      </Reveal>
      <Reveal>
        <Display as="h2" className="mx-auto max-w-[16ch]">
          Encuentra lo que ya está ganando.
        </Display>
      </Reveal>
      <Reveal>
        <Lede className="mx-auto max-w-xl">
          Abre {BRAND_NAME}, guarda la primera señal y conecta tu tienda cuando
          quieras validar.
        </Lede>
      </Reveal>
      <Reveal className="mt-9 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
        <MagneticButton>
          <Button variant="action" size="lg" className="h-11 px-5 text-[0.9375rem]" asChild>
            <Link href="/login">Empezar gratis</Link>
          </Button>
        </MagneticButton>
        <a
          href="#como"
          className="group/ghost inline-flex h-11 items-center gap-1.5 px-2.5 text-[0.9375rem] font-medium"
        >
          Ver el flujo{" "}
          <span
            className="inline-block transition-transform duration-200 motion-safe:group-hover/ghost:translate-x-1"
            aria-hidden="true"
          >
            →
          </span>
        </a>
      </Reveal>
    </section>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-canvas pt-8 pb-11">
      <div className={`${frame} flex flex-wrap items-center justify-between gap-6`}>
        <div className="flex items-center gap-3">
          <span className="grid size-6 place-items-center rounded-md border border-action-border bg-logo-gradient text-foreground">
            <PulseMark className="h-3.5 w-4" />
          </span>
          <p className="text-sm text-muted-foreground">
            {BRAND_NAME} — {BRAND_TAGLINE.charAt(0).toLowerCase()}
            {BRAND_TAGLINE.slice(1)}
          </p>
        </div>
        <nav className="flex gap-5 text-[0.8125rem] text-muted-foreground" aria-label="Pie">
          <a className="hover:text-foreground" href="#producto">Producto</a>
          <a className="hover:text-foreground" href="#precios">Precios</a>
          <a className="hover:text-foreground" href="#faq">FAQ</a>
          <a className="hover:text-foreground" href={`mailto:${BRAND_SUPPORT_EMAIL}`}>Soporte</a>
        </nav>
      </div>
    </footer>
  );
}
