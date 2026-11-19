# Glass — addendum del sistema v3 (Catchr B/N)

> 05/11/2026 · Addendum de `README.md` §4 y `components.md`. **Monocromo:** el cristal es blanco con transparencia sobre negro; los bordes "metal" son **gris/plata**, nunca verdes. El verde metálico sigue siendo **solo** `variant="action"` (y `chart-1`). Nada de violeta.
> Uso: superficies destacadas (landing, perfil, KPIs hero, modales de marketing). **No** en tablas densas, inputs ni el grid de ads (rendimiento y legibilidad).
> Preview (archivo v3): `docs/_archive/design-v3/glass-preview.html` / `glass-preview.png`.

## (a) Tokens glass — pegar en `tokens.v4.css`

Pegar el bloque `:root` **dentro** del `:root` existente (al final) y las líneas `@theme inline` dentro del `@theme inline` existente; los `@utility` y `@media` van al final del archivo, antes de `@layer base`.

```css
/* ===================== GLASS (addendum v3) ===================== */
:root {
  /* relleno: blanco 3 / 4,5 / 6 % sobre negro */
  --glass-bg-subtle: oklch(1 0 0 / 0.03);
  --glass-bg: oklch(1 0 0 / 0.045);
  --glass-bg-strong: oklch(1 0 0 / 0.06);
  /* desenfoque del fondo (se usa en backdrop-filter) */
  --glass-blur: blur(16px) saturate(140%);
  --glass-blur-strong: blur(20px) saturate(160%);
  /* borde hairline 1 px blanco 10 % (8–12 %) */
  --glass-border: oklch(1 0 0 / 0.10);
  --glass-border-hover: oklch(1 0 0 / 0.16);
  /* brillo superior: línea + degradado que muere al 40 % */
  --glass-highlight: linear-gradient(180deg, oklch(1 0 0 / 0.20) 0%, oklch(1 0 0 / 0.04) 18%, oklch(1 0 0 / 0) 40%);
  --glass-highlight-line: oklch(1 0 0 / 0.22);
  /* borde metal plata (gris, nunca verde): #FFFFFF → #9A9A9A → #3D3D3D → #D4D4D4 */
  --glass-border-metal: linear-gradient(160deg,
    oklch(1 0 0 / 0.55) 0%,
    oklch(0.6862 0 0 / 0.35) 28%,
    oklch(0.3500 0 0 / 0.20) 55%,
    oklch(0.8699 0 0 / 0.45) 100%);
  /* fallback opaco sin backdrop-filter / reduced-transparency */
  --glass-fallback: oklch(0.1822 0 0);         /* #121212 = card */
  --glass-fallback-strong: oklch(0.2178 0 0);  /* #1A1A1A = elevated */
  /* sombras */
  --shadow-glass:
    inset 0 1px 0 oklch(1 0 0 / 0.08),
    0 1px 2px oklch(0 0 0 / 0.5),
    0 12px 32px -12px oklch(0 0 0 / 0.7);
  --shadow-glass-hover:
    inset 0 1px 0 oklch(1 0 0 / 0.12),
    0 0 0 1px oklch(1 0 0 / 0.06),
    0 0 32px oklch(1 0 0 / 0.06),
    0 20px 48px -16px oklch(0 0 0 / 0.8);
}

@theme inline {
  --color-glass: var(--glass-bg);
  --color-glass-subtle: var(--glass-bg-subtle);
  --color-glass-strong: var(--glass-bg-strong);
  --color-glass-border: var(--glass-border);
  --color-glass-border-hover: var(--glass-border-hover);
  --shadow-glass: var(--shadow-glass);
  --shadow-glass-hover: var(--shadow-glass-hover);
}

/* Cristal base: fondo + blur + hairline + brillo superior */
@utility glass {
  background-color: var(--glass-bg);
  background-image: var(--glass-highlight);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow-glass);
}
@utility glass-subtle { background-color: var(--glass-bg-subtle); }
@utility glass-strong {
  background-color: var(--glass-bg-strong);
  -webkit-backdrop-filter: var(--glass-blur-strong);
  backdrop-filter: var(--glass-blur-strong);
}

/* Cristal con borde metal plata (técnica padding-box / border-box).
   El fondo interior debe ser OPACO en la capa padding-box para que el
   gradiente solo asome en el borde: se mezcla el cristal sobre #0A0A0A. */
@utility glass-metal {
  border: 1px solid transparent;
  background:
    var(--glass-highlight) padding-box,
    linear-gradient(var(--glass-bg-strong), var(--glass-bg-strong)) padding-box,
    linear-gradient(oklch(0.1448 0 0 / 0.72), oklch(0.1448 0 0 / 0.72)) padding-box,
    var(--glass-border-metal) border-box;
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
  box-shadow: var(--shadow-glass);
}

/* Alternativa si el interior debe ser 100 % transparente (sin velo #0A0A0A):
   borde con máscara en un ::before (no usar junto con overflow-hidden en el padre). */
.glass-metal-mask { position: relative; isolation: isolate; }
.glass-metal-mask::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
  background: var(--glass-border-metal);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
          mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  pointer-events: none; z-index: -1;
}

/* Fallback: navegadores sin backdrop-filter → superficie opaca */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass, .glass-strong, .glass-metal { background-color: var(--glass-fallback); }
  .glass-strong { background-color: var(--glass-fallback-strong); }
}
/* Accesibilidad: el usuario pide menos transparencia → opaco, sin blur */
@media (prefers-reduced-transparency: reduce) {
  .glass, .glass-subtle, .glass-strong, .glass-metal {
    background-color: var(--glass-fallback);
    -webkit-backdrop-filter: none; backdrop-filter: none;
  }
  .glass-metal {
    background:
      linear-gradient(var(--glass-fallback), var(--glass-fallback)) padding-box,
      var(--glass-border-metal) border-box;
  }
}
```

Notas:
- En Tailwind v4 las clases `@utility` no aceptan variantes dentro del selector `@supports`/`@media`; por eso los fallbacks usan `.glass` como selector plano (funciona porque la utilidad genera esa misma clase).
- El cristal solo luce si hay **algo detrás** (glow, radar, imagen). Sobre negro liso, `glass` ≈ #0B0B0B: es intencionado (sutil, desmodus).
- Contraste: el texto sobre cristal se calcula contra el peor caso opaco (#121212): #F5F5F5 17,18:1 · #9A9A9A 6,66:1.

### Card de cristal — clases Tailwind de ejemplo
```tsx
<div className="glass rounded-2xl p-5 transition-[box-shadow,border-color,transform] duration-200 ease-out
                hover:border-glass-border-hover hover:shadow-glass-hover">
  <p className="font-mono text-2xs uppercase tracking-[0.12em] text-muted-foreground">Ads activos</p>
  <p className="mt-2 text-3xl font-semibold tabular tracking-tight text-foreground">4 229</p>
  <p className="mt-1 text-sm text-muted-foreground">+12 % vs. semana pasada</p>
</div>
```
Variantes: `glass glass-subtle` (fondos grandes), `glass glass-strong` (modales/popovers de marketing), `glass-metal` (tarjetas destacadas, business card). Radio: `rounded-2xl` (16 px) en cards; `rounded-xl` (12 px) en piezas pequeñas.

---

## (b) Radar / Pulse Mark de la landing — rediseño  ⚠️ **toca la marca → avisar al CMO**

**Estado actual** (`/workspace/branding/landing-v3/index.html` l. 54–95, `styles.css` l. 248–295, captura `catchr-v3-01.png`):
- 4 anillos con opacidades crecientes 0,10→0,38 y grosores 1–1,5 px que **giran** (48/36/28 s) → demasiado presentes y el giro de un círculo no se percibe (coste sin efecto).
- Barrido = cuña SVG con `transform-box: fill-box` + `transform-origin: 0 0`: rota sobre la esquina de su caja, no sobre el centro → en la captura aparece como un **triángulo duro que se sale arriba a la izquierda** (bug visual).
- Glifo central = arcos + línea dibujados a mano, **no** la geometría del Pulse Mark oficial (`catchr-pulse-mark-mono.svg`), a escala ~170 px con glow: compite con el titular.
- Ticks, blips y glow radial al 22 % pulsando: correcto en intención, algo cargado.

### Propuesta principal "Quiet Radar" (HTML + CSS autocontenidos)
Anillos estáticos de 1 px (blanco 6–10 %), barrido `conic-gradient` blanco 0→18 % rotando 7 s alrededor del centro real, glow radial suave, Pulse Mark oficial monocromo centrado con un pulso sutil (escala 1→1,03, 4 s). Todo en CSS/HTML, sin JS.

```html
<div class="ws-radar" role="img" aria-label="Catchr: radar de señales">
  <div class="ws-radar__glow"></div>
  <div class="ws-radar__rings"></div>
  <div class="ws-radar__sweep"></div>
  <div class="ws-radar__cross"></div>
  <span class="ws-radar__blip" style="--x:68%;--y:30%;--d:0s"></span>
  <span class="ws-radar__blip" style="--x:61%;--y:63%;--d:2.3s"></span>
  <span class="ws-radar__blip" style="--x:36%;--y:27%;--d:4.6s"></span>
  <div class="ws-radar__mark">
    <svg viewBox="16 16 36 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M22 20v24" stroke-width="5"/>
      <path d="M30 26c6 0 10 4 10 6s-4 6-10 6" stroke-width="4"/>
      <path d="M30 20c12 0 18 7 18 12s-6 12-18 12" stroke-width="3.5" opacity="0.85"/>
    </svg>
  </div>
</div>
```

```css
.ws-radar {
  --size: min(520px, 90vw);
  --ring: rgba(255,255,255,0.07);
  position: relative; width: var(--size); aspect-ratio: 1; margin-inline: auto;
  border-radius: 50%; color: #F5F5F5; isolation: isolate;
}
.ws-radar__glow {
  position: absolute; inset: 18%; border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.04) 45%, transparent 70%);
  filter: blur(24px);
}
/* 4 anillos de 1 px y retícula muy tenue, dibujados con gradientes (sin SVG) */
.ws-radar__rings {
  position: absolute; inset: 0; border-radius: 50%;
  background:
    radial-gradient(circle, transparent calc(24% - 1px), rgba(255,255,255,0.10) 24%, transparent calc(24% + 1px)),
    radial-gradient(circle, transparent calc(36% - 1px), rgba(255,255,255,0.08) 36%, transparent calc(36% + 1px)),
    radial-gradient(circle, transparent calc(48% - 1px), rgba(255,255,255,0.07) 48%, transparent calc(48% + 1px)),
    radial-gradient(circle, transparent calc(60% - 1px), rgba(255,255,255,0.06) 60%, transparent calc(60% + 1px));
  -webkit-mask: radial-gradient(circle, #000 70%, transparent 71%);
          mask: radial-gradient(circle, #000 70%, transparent 71%);
}
.ws-radar__cross {
  position: absolute; inset: 0; border-radius: 50%;
  background:
    linear-gradient(to right, transparent calc(50% - 0.5px), var(--ring) 50%, transparent calc(50% + 0.5px)),
    linear-gradient(to bottom, transparent calc(50% - 0.5px), var(--ring) 50%, transparent calc(50% + 0.5px));
  -webkit-mask: radial-gradient(circle, transparent 14%, #000 15%, #000 46%, transparent 70%);
          mask: radial-gradient(circle, transparent 14%, #000 15%, #000 46%, transparent 70%);
  opacity: .7;
}
/* Barrido: cono blanco 0→18 % que termina en un filo, rotando en torno al centro */
.ws-radar__sweep {
  position: absolute; inset: 0; border-radius: 50%;
  background: conic-gradient(from 0deg,
    rgba(255,255,255,0) 0deg, rgba(255,255,255,0) 290deg,
    rgba(255,255,255,0.10) 345deg, rgba(255,255,255,0.18) 359deg, rgba(255,255,255,0) 360deg);
  -webkit-mask: radial-gradient(circle, transparent 10%, #000 11%, #000 69%, transparent 70%);
          mask: radial-gradient(circle, transparent 10%, #000 11%, #000 69%, transparent 70%);
  animation: ws-sweep 7s linear infinite;
}
.ws-radar__blip {
  position: absolute; left: var(--x); top: var(--y); width: 4px; height: 4px; margin: -2px;
  border-radius: 50%; background: #F5F5F5; box-shadow: 0 0 8px rgba(255,255,255,0.6);
  opacity: 0; animation: ws-blip 7s ease-out infinite; animation-delay: var(--d);
}
.ws-radar__mark {
  position: absolute; inset: 0; margin: auto; width: 22%; aspect-ratio: 1;
  display: grid; place-items: center; border-radius: 26%;
  background: linear-gradient(180deg, #1A1A1A, #0A0A0A);
  border: 1px solid rgba(255,255,255,0.18);
  box-shadow: 0 0 0 1px rgba(0,0,0,.6), 0 0 32px rgba(255,255,255,0.10);
  animation: ws-pulse 4s ease-in-out infinite;
}
.ws-radar__mark svg { width: 58%; height: auto; filter: drop-shadow(0 0 4px rgba(255,255,255,0.45)); }

@keyframes ws-sweep { to { transform: rotate(1turn); } }
@keyframes ws-pulse {
  0%, 100% { transform: scale(1);    box-shadow: 0 0 0 1px rgba(0,0,0,.6), 0 0 24px rgba(255,255,255,0.08); }
  50%      { transform: scale(1.03); box-shadow: 0 0 0 1px rgba(0,0,0,.6), 0 0 40px rgba(255,255,255,0.16); }
}
@keyframes ws-blip { 0% { opacity: 0; } 4% { opacity: 1; } 40% { opacity: .15; } 100% { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .ws-radar__sweep, .ws-radar__mark, .ws-radar__blip { animation: none; }
  .ws-radar__sweep { transform: rotate(35deg); }   /* barrido congelado, sigue leyéndose como radar */
  .ws-radar__blip { opacity: .6; }
}
```
Tamaños: 520 px en desktop, 90vw en móvil; el chip del Pulse Mark es el 22 % (≈ 114 px) frente a los ~170 px actuales. Rendimiento: solo se anima `transform`/`opacity` (compositor).

### Alternativa "Halo + osciloscopio" (estática, classy)
Orbe/halo estático con grano (SVG `feTurbulence` en data-URI) y una línea de señal tipo osciloscopio que atraviesa el halo; el Pulse Mark pequeño encima. Movimiento opcional: la traza se "dibuja" una vez (1,6 s) al entrar.

```html
<div class="ws-orb" role="img" aria-label="Catchr: señal">
  <div class="ws-orb__halo"></div>
  <div class="ws-orb__grain"></div>
  <svg class="ws-orb__scope" viewBox="0 0 520 120" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 60 H170 L186 60 L196 34 L208 92 L220 18 L234 100 L246 50 L258 66 L270 60 H520"
          fill="none" stroke="#F5F5F5" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>
  </svg>
  <div class="ws-orb__mark"><svg viewBox="16 16 36 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 20v24" stroke-width="5"/><path d="M30 26c6 0 10 4 10 6s-4 6-10 6" stroke-width="4"/><path d="M30 20c12 0 18 7 18 12s-6 12-18 12" stroke-width="3.5" opacity="0.85"/></svg></div>
</div>
```
```css
.ws-orb { position: relative; width: min(520px, 90vw); aspect-ratio: 1; margin-inline: auto; color: #F5F5F5; isolation: isolate; }
.ws-orb__halo {
  position: absolute; inset: 10%; border-radius: 50%;
  background:
    radial-gradient(circle at 50% 42%, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.06) 32%, transparent 62%),
    radial-gradient(circle, transparent 58%, rgba(255,255,255,0.10) 60%, transparent 61.5%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.08);
}
.ws-orb__grain {
  position: absolute; inset: 10%; border-radius: 50%; opacity: .18; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
}
.ws-orb__scope {
  position: absolute; left: 0; right: 0; top: 50%; height: 23%; translate: 0 -50%; width: 100%;
  -webkit-mask: linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent);
          mask: linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent);
  filter: drop-shadow(0 0 6px rgba(255,255,255,0.5));
}
.ws-orb__scope path { stroke-dasharray: 900; stroke-dashoffset: 900; animation: ws-trace 1.6s cubic-bezier(.2,.7,.2,1) .2s forwards; }
.ws-orb__mark {
  position: absolute; left: 50%; top: 22%; translate: -50% 0; width: 56px; aspect-ratio: 1;
  display: grid; place-items: center; border-radius: 14px;
  background: linear-gradient(180deg,#1A1A1A,#0A0A0A); border: 1px solid rgba(255,255,255,0.18);
}
.ws-orb__mark svg { width: 60%; }
@keyframes ws-trace { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .ws-orb__scope path { animation: none; stroke-dashoffset: 0; } }
```

**Para el CMO:** (1) el glifo de la landing pasa a la **geometría oficial** del Pulse Mark dentro del chip (antes era un dibujo propio); (2) radar más silencioso (anillos 6–10 %, sin giro de anillos, barrido cónico 7 s); (3) alternativa estática "Halo + osciloscopio". Ninguno cambia el logo ni los colores; sí cambian la pieza hero de marca.

---

## (c) Hover de cards de cristal: tilt + glare

Reglas:
- **Tilt máx. 4°** en X e Y; `perspective: 900px` (rango 800–1000); escala 1 → 1,01 opcional.
- **Glare** que sigue al cursor: `radial-gradient(240px circle at var(--mx) var(--my), rgba(255,255,255,.10), transparent 60%)` en un `::after`, opacidad 0 → 1 en hover.
- Transición **200 ms** (150–250) `cubic-bezier(.2,.7,.2,1)` en `transform`, `box-shadow`, `border-color`; mientras el puntero se mueve, sin transición en `transform` (se aplica por rAF) y al salir vuelve a 0 con transición.
- Solo con `@media (hover: hover) and (pointer: fine)`. Táctil: nada (solo `active:scale-[.99]` opcional).
- `prefers-reduced-motion: reduce` → sin tilt; se mantiene solo el cambio de borde/sombra (y el glare estático opcional).
- **Nunca** en tablas, filas, inputs, selects, formularios, menús ni en el grid de ads (cards con vídeo). Solo cards de presentación (landing, KPIs hero, business card, pricing).
- Accesibilidad: el tilt es decorativo; el foco de teclado usa `focus-visible:ring-2 ring-ring/50` y **no** inclina.

```css
.glass-tilt { transform-style: preserve-3d; transform: perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition: transform 200ms cubic-bezier(.2,.7,.2,1), box-shadow 200ms, border-color 200ms; position: relative; }
.glass-tilt::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0;
  background: radial-gradient(240px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,.10), transparent 60%);
  transition: opacity 200ms; }
@media (hover: hover) and (pointer: fine) {
  .glass-tilt:hover { box-shadow: var(--shadow-glass-hover); }
  .glass-tilt:hover::after { opacity: 1; }
  .glass-tilt[data-tilting="true"] { transition: box-shadow 200ms, border-color 200ms; }
}
@media (prefers-reduced-motion: reduce) { .glass-tilt { transform: none !important; } }
```

```ts
// src/hooks/use-tilt.ts — referencia
"use client";
import { useCallback, useEffect, useRef } from "react";

type TiltOptions = { max?: number; perspective?: number; glare?: boolean };

export function useTilt<T extends HTMLElement>({ max = 4, perspective = 900, glare = true }: TiltOptions = {}) {
  const ref = useRef<T | null>(null);
  const frame = useRef<number | null>(null);
  const enabled = useRef(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { enabled.current = fine.matches && !reduce.matches; };
    update();
    fine.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => { fine.removeEventListener("change", update); reduce.removeEventListener("change", update); };
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<T>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;   // 0..1
    const py = (e.clientY - r.top) / r.height;
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      if (glare) { el.style.setProperty("--mx", `${px * 100}%`); el.style.setProperty("--my", `${py * 100}%`); }
      if (!enabled.current) return;
      el.dataset.tilting = "true";
      el.style.setProperty("--rx", `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
    });
  }, [glare, max]);

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (frame.current) cancelAnimationFrame(frame.current);
    el.dataset.tilting = "false";
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }, []);

  useEffect(() => () => { if (frame.current) cancelAnimationFrame(frame.current); }, []);

  return { ref, onPointerMove, onPointerLeave, style: { ["--perspective" as string]: `${perspective}px` } };
}
// Uso: const tilt = useTilt<HTMLDivElement>(); <div {...tilt} className="glass glass-tilt rounded-2xl p-5">…</div>
```

---

## (d) Business card del perfil  [MVP solo UI]

Tarjeta `glass-metal` de **360 × 220 px** (min-height 220; crece si la bio llega a 3 líneas), radio **16 px**, padding 20 px. Tilt opcional (§c) solo en la vista pública del perfil, no en ajustes.

```ts
type SocialNetwork = "instagram" | "tiktok" | "x" | "youtube";

type ProfileBusinessCardProps = {
  name: string | null;
  username: string | null;            // sin "@", se pinta con "@"
  avatarUrl?: string | null;
  bio?: string | null;                // máx. 160 caracteres (se valida al guardar), line-clamp-3
  store?: { label: string; url: string } | null;   // "tienda.com" + URL absoluta
  socials?: Partial<Record<SocialNetwork, string>>; // URLs
  isOwner?: boolean;                  // muestra "Editar"
  loading?: boolean;                  // skeleton
  onEdit?: () => void;
  onShare?: () => void;               // navigator.share → fallback copiar enlace + toast
  className?: string;
};
```

Wireframe (360 × 220):
```
┌──────────────────────────────────────────────┐  glass-metal · rounded-2xl · p-5
│ ┌──────┐  Clem Martín                  [⋯]   │  avatar 64 · nombre text-md 600
│ │  CL  │  @clem                              │  @username text-sm muted
│ └──────┘                                     │
│ Dropshipper desde 2021. Pruebo 20 creatives  │  bio text-sm text-ink-secondary
│ por semana y comparto lo que escala en Meta  │  line-clamp-3 (≤160 car.)
│ y TikTok.                                    │
│ 🛍 tienda.com ↗          ◎  ♪  𝕏  ▶          │  tienda (icono+enlace) · redes 32px
│ ─────────────────────────────────────────── │  hairline
│ [ Editar ]                    [ Compartir ↗ ]│  outline sm · inverse sm
└──────────────────────────────────────────────┘
```

Medidas: avatar 64 px `rounded-full` con ring 1 px blanco 18 % + offset 2 px negro; gap avatar–texto 16 px; bloques separados 12 px; iconos de red 32 × 32 (icono 16); botones `sm` (32 px alto).

Clases exactas:
```tsx
<article className="glass-metal relative flex w-[360px] min-h-[220px] flex-col gap-3 rounded-2xl p-5 text-foreground">
  <header className="flex items-center gap-4">
    <Avatar className="size-16 ring-1 ring-white/20 ring-offset-2 ring-offset-black">
      <AvatarImage src={avatarUrl ?? undefined} alt="" />
      <AvatarFallback className="bg-secondary text-lg font-semibold text-foreground">{initials}</AvatarFallback>
    </Avatar>
    <div className="min-w-0 flex-1">
      <h3 className="truncate text-md font-semibold tracking-tight">{name}</h3>
      <p className="truncate text-sm text-muted-foreground">@{username}</p>
    </div>
  </header>
  {bio && <p className="line-clamp-3 text-sm leading-5 text-ink-secondary">{bio}</p>}
  <div className="flex items-center justify-between gap-3">
    {store && (
      <a href={store.url} target="_blank" rel="noopener noreferrer"
         className="inline-flex min-w-0 items-center gap-1.5 text-sm text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm">
        <Store className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="truncate">{store.label}</span>
        <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
      </a>
    )}
    <ul className="ml-auto flex items-center gap-1">
      {/* por red presente */}
      <li><a href={url} aria-label="Instagram" target="_blank" rel="noopener noreferrer"
             className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
        <Instagram className="size-4" aria-hidden /></a></li>
    </ul>
  </div>
  <footer className="mt-auto flex items-center justify-between border-t border-glass-border pt-3">
    {isOwner && <Button variant="outline" size="sm" onClick={onEdit}><Pencil />Editar</Button>}
    <Button variant="inverse" size="sm" className="ml-auto" onClick={onShare}><Share2 />Compartir</Button>
  </footer>
</article>
```

Iconos: Lucide `Instagram`, `Youtube`, `Store`, `ArrowUpRight`, `Pencil`, `Share2`. TikTok y X no existen en Lucide → SVG propio `currentColor` 16 px (`components/icons/brand-icons.tsx`), monocromo (**no** colores de plataforma en la card).

**Botones:** "Editar" = `outline`; "Compartir" = `inverse` (blanco). **Ninguno es `action`**: la tarjeta no tiene acción principal de negocio. Excepción: en un perfil vacío del dueño, "Completar perfil" sí puede ser `action` (es el CTA de la pantalla).

Estados:
| Estado | Render |
|---|---|
| Sin avatar | `AvatarFallback` con iniciales (2 letras de `name` o `username`; si no hay ninguno, icono `User` `size-6 text-muted-foreground`) |
| Sin redes | se oculta la `<ul>`; la tienda ocupa la fila. Sin tienda ni redes → se oculta la fila entera |
| Sin bio | se omite el párrafo; la card mantiene 220 px (footer `mt-auto`) |
| Vacío (dueño, sin nada) | avatar fallback + `name` = "Tu nombre" `text-muted-foreground`, bio = "Añade una bio corta (máx. 160 caracteres)." `text-sm text-muted-foreground italic`, footer: `Button variant="action" size="sm"` "Completar perfil" + Compartir oculto |
| Vacío (visitante) | no se renderiza la card; `EmptyState` "Este perfil aún no tiene datos" |
| Skeleton (`loading`) | misma caja `glass-metal`; `Skeleton` (`bg-white/5 animate-pulse`): círculo `size-16`, barras `h-4 w-36` y `h-3 w-24`, 3 líneas `h-3 w-full / w-11/12 / w-2/3`, fila `h-8 w-full`; `aria-busy="true"` |
| Bio larga | `line-clamp-3` + `title={bio}`; el input de edición corta a 160 con contador `text-2xs tabular` |
| Enlace roto/sin https | se normaliza a `https://`; si no es URL válida no se pinta |

## (b.1) Restricciones del Pulse Mark (aprobadas por el CMO, 2026-11-05)

Quiet Radar es la versión **aprobada y activa** (ya aplicada en la landing v3). "Halo + osciloscopio" se queda como alternativa documentada, **no activa**. Si `apps/web` ya incluye el radar antiguo, hay que sustituirlo por Quiet Radar.

1. Usa solo la geometría oficial: los paths del SVG mono (`docs/specs/design/logo/catchr-pulse-mark-mono.svg`) o el SVG inline de §b. No redibujes los arcos a mano.
2. El mark va en monocromo `#F5F5F5` sobre un chip con gradiente `#1A1A1A→#0A0A0A`. Puede llevar glow blanco.
3. Nunca tiñas el mark de verde ni de metal: el metal es exclusivo de `variant="action"`.
4. En el hero, el chip ocupa ~22 % del diámetro del radar y no debe competir con el H1.
5. El wordmark va aparte y siempre se escribe «Catchr», con C mayúscula y sin «e».
