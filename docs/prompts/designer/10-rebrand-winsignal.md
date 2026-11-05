# Designer-10 — Rebrand a WinSignal v3 (solo piel: tokens B/N, Geist, marca, logo mono, favicon/OG y botón `action`)

**Rama sugerida:** `feat/design-rebrand-winsignal` · **Base:** `main` ≥ 2584f18 (PRs #5–#18: FE-01…04, designer 01–09, INT-B, generador, login con contraseña) · **Fuente:** brief CMO v3 **definitivo** "WinSignal" (05/11/2026), que sustituye a v1 (verde TrendTrack) y v2 (violeta/fucsia).
**Alcance cerrado:** `globals.css`, fuente Geist, `brand.ts`, logo mono, favicon/OG, variante `action` de Button y su aplicación a los botones de acción, y grep residual. Nada de layout, features ni rediseño de componentes.

**Look:** desmodus.co — negro/blanco, hairlines blancas, glows blancos sutiles, solo dark. **Única excepción cromática:** los botones de acción en metal verde "Metal Signal".

## 0. Verifica antes de editar
Las rutas están comprobadas en `main` 2584f18. Confírmalas antes de tocar:
```bash
cd apps/web
ls src/app/globals.css src/app/layout.tsx src/lib/brand.ts src/components/layout/logo.tsx src/components/ui/button.tsx src/app/favicon.ico
rg -n 'variant="lime"|brand-lime|bg-logo-gradient|\bRadar\b|AdRadar|adradar' src
rg -n "\.dark|custom-variant dark|font-inter|next/font" src/app
```
Si una ruta se ha movido, localízala con `rg` y edita esa; **no crees duplicados**. Si `main` ya trae parte del cambio, no la repitas.

## Leer
- `docs/specs/design/tokens.v4.css` (fuente de verdad, oklch, dark en `:root`, sin `.dark`), `README.md` §1, §4 y §11, y `components.md` §1 (variante `action`).
- `docs/specs/design/logo/`: `winsignal-pulse-mark-mono.svg` (glifo `currentColor`), `winsignal-pulse-mark.svg` (chip negro + glifo), `winsignal-favicon.svg`, `favicon.ico`, `apple-icon.png`. Horizontal: `docs/specs/design/logo-winsignal.svg`.
- `apps/web/AGENTS.md` y, para `next/font`, `icon`, `apple-icon` y `opengraph-image`, `apps/web/node_modules/next/dist/docs/`.

## 1. `src/app/globals.css` → `tokens.v4.css` (solo dark)
Reemplaza `globals.css` **entero** por `docs/specs/design/tokens.v4.css`:
- Paleta en `:root`; se borra el bloque `.dark { … }`. El MVP es **solo dark**.
- `@custom-variant dark (&:where(*));` (antes `&:is(.dark *)`) hace que los `dark:*` de shadcn apliquen siempre.
- En `layout.tsx`, `<html>` no lleva clase `dark`.
- `src/components/ui/chart.tsx` no se toca. Si algún `ChartConfig` usa `theme: { light, dark }`, pásalo a `color: "var(--chart-N)"`.

| Token | Hex | oklch |
|---|---|---|
| `--background`, `--sidebar` | #000000 | `oklch(0.0000 0 0)` |
| `--canvas` (paper, panel) | #0A0A0A | `oklch(0.1448 0 0)` |
| `--card` | #121212 | `oklch(0.1822 0 0)` |
| `--popover` / `--secondary` / `--muted` / `--accent` / `--sidebar-accent` | #1A1A1A | `oklch(0.2178 0 0)` |
| `--foreground`, `--primary`, `--ring` (y `--sidebar-ring`), `--inverse`, `--brand`, `--brand-lime` | #F5F5F5 | `oklch(0.9702 0 0)` |
| `--ink-secondary` | #C4C4C4 | `oklch(0.8203 0 0)` |
| `--muted-foreground` | #9A9A9A | `oklch(0.6862 0 0)` |
| `--primary-foreground`, `--action-foreground` | #09090B | `oklch(0.1408 0.0044 285.82)` |
| `--border` / `--input` / `--border-strong` | blanco 11 % / 11 % / 24 % | `oklch(1 0 0 / 0.11)` · `/ 0.24` |
| `--action-highlight` | #E8FF8A | `oklch(0.9588 0.1446 118.36)` |
| `--action-face` (= `--chart-1`) | #C8F54A | `oklch(0.9082 0.1965 123.25)` |
| `--action-mid` | #8FCE00 | `oklch(0.7789 0.2049 128.43)` |

`primary` es **blanco**, no verde: lo usan checkbox, slider, progress, foco de inputs, chips y el Button `default`, y todo eso debe quedar monocromo. El foco (`--ring`) también es blanco #F5F5F5. El verde vive solo en `--action*` y `--chart-1`. `success`, `danger`, `warning`, `info`, `promo` y `platform-*` no cambian.

## 2. Fuente: de Inter a Geist (paquete `geist`)
- `npm i geist` en `apps/web` (única dependencia nueva).
- En `layout.tsx` quita `Inter` y `Geist_Mono` de `next/font/google`:
  ```tsx
  import { GeistSans } from "geist/font/sans";
  import { GeistMono } from "geist/font/mono";
  // <html lang="es" className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}>
  ```
  Exponen `--font-geist-sans` / `--font-geist-mono`, que lee `@theme`. Compruébalo en `node_modules/geist`; si no coinciden, ajusta **solo** las líneas de fuente de `@theme` y anótalo.

## 3. `src/lib/brand.ts` y textos
```ts
export const BRAND_NAME = "WinSignal"; // S mayúscula, siempre
export const BRAND_TAGLINE = "Encuentra la señal. Ignora el ruido.";
export const BRAND_SUPPORT_EMAIL = "soporte@winsignal.example"; // INTEGRATION(brand): dominio real pendiente (k)
```
- `metadata` de `layout.tsx`: `title` = `` `${BRAND_NAME} — ${BRAND_TAGLINE}` ``, `description` = "Anuncios ganadores de Meta, TikTok y Google, validados con tu Shopify y con creatives de IA.".
- "AdRadar" literal → `{BRAND_NAME}` en `src/app/login/page.tsx` ("Entra en …") y `src/app/onboarding/page.tsx` ("Configura …").
- `src/lib/data/account.ts`: `demo@adradar.example` → `demo@winsignal.example`. `src/lib/mocks/shopify.ts`: `adradar-demo.myshopify.com` → `winsignal-demo.myshopify.com`.
- `src/components/auth/auth-shell.tsx`: `text-brand-lime` (palabra "ganando" y checks) → `text-foreground`; el badge `bg-brand-lime … text-brand-lime-foreground` → `bg-inverse text-inverse-foreground` (blanco). Sin más cambios.

## 4. Logo mono: `src/components/layout/logo.tsx`
Glifo del CMO (`/workspace/branding/winsignal-pulse-mark-mono-v3.svg`) en `currentColor`. **Conserva la firma** `{ href, variant, className }`:
```tsx
// = docs/specs/design/logo/winsignal-pulse-mark-mono.svg
export function PulseMark({ className }: { className?: string }) {
  return (
    <svg viewBox="16 16 36 32" fill="none" stroke="currentColor" strokeLinecap="round"
      strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M22 20v24" strokeWidth={5} />
      <path d="M30 26c6 0 10 4 10 6s-4 6-10 6" strokeWidth={4} />
      <path d="M30 20c12 0 18 7 18 12s-6 12-18 12" strokeWidth={3.5} opacity={0.85} />
    </svg>
  );
}
```
- Chip: `<span className="grid size-8 place-items-center rounded-lg border border-action-border bg-logo-gradient text-foreground shadow-glow-white"><PulseMark className="h-[18px] w-5 drop-shadow-[0_0_3px_oklch(1_0_0/0.45)]" /></span>`. `bg-logo-gradient` es ahora el chip gris #1A1A1A → #0A0A0A (180°); el glow es opcional (si molesta, quita el `drop-shadow`).
- Wordmark: `<span className="text-lg font-semibold tracking-[-0.02em] text-foreground">{BRAND_NAME}</span>`.
- `variant` se acepta y se ignora (todo es dark); deja un comentario.
- Exporta `PulseMark`. En `src/components/shopify/connect-shopify-card.tsx` el tile (≈ l. 40–41) pinta `<Radar className="size-[18px] text-black" />` sobre `bg-logo-gradient`: cambia **solo** ese icono por `<PulseMark className="h-[18px] w-5" />` y el tile a `text-foreground`. Repite en cualquier otro `Radar` usado como logo.

## 5. Favicon e imagen OG (mono, sin gradientes de color)
| Acción | Ruta | Origen |
|---|---|---|
| sustituir | `src/app/favicon.ico` | `docs/specs/design/logo/favicon.ico` (16/32/48) |
| crear | `src/app/icon.svg` | `docs/specs/design/logo/winsignal-favicon.svg` |
| crear | `src/app/apple-icon.png` | `docs/specs/design/logo/apple-icon.png` (180×180, opaco) |
| crear | `src/app/opengraph-image.tsx` | `ImageResponse` de `next/og`, 1200×630, `alt` "WinSignal — Encuentra la señal. Ignora el ruido." |

OG: fondo `#000000`; arriba a la izquierda el SVG de `logo/winsignal-pulse-mark.svg` inline a 96 px (chip #1A1A1A→#0A0A0A con borde blanco 18 % y glifo `#F5F5F5`); al lado "WinSignal" 64 px peso 600 `#F5F5F5`, tracking −0.02em; debajo la tagline 32 px `#9A9A9A`. Glow opcional: un `radial-gradient(circle at 20% 30%, rgba(255,255,255,0.08), transparent 60%)` de fondo. **Sin verde ni gradientes de color.** Es la única excepción a "sin hex": `// hex: ImageResponse no resuelve tokens`.

## 6. Button: variante `action` (metal verde) — `src/components/ui/button.tsx`
Añade en `cva` (clases exactas de `components.md` §1):
```ts
action:
  "bg-action border-action-border text-action-foreground font-semibold shadow-action " +
  "transition-[filter,box-shadow] duration-150 " +
  "hover:brightness-106 hover:shadow-action-hover " +
  "active:brightness-95 active:shadow-action " +
  "focus-visible:border-action-border focus-visible:ring-ring/50 " +
  "disabled:brightness-75 disabled:saturate-50 disabled:shadow-none " +
  "aria-expanded:brightness-106 [&_svg]:text-action-foreground",
```
- `lime` pasa a ser **alias** de `action` (mismas clases; no lo borres para no romper).
- `default` se queda como está (`bg-primary` = blanco, texto #09090B). `link`: `text-primary` → `text-foreground`.
- Aplica `variant="action"` **solo** aquí (cambia la prop, nada más):

| Archivo | Botón |
|---|---|
| `src/app/(app)/ads/page.tsx` (≈ l. 56) | "Mejorar plan" (`lime` → `action`) |
| `src/components/layout/plan-usage-card.tsx` (≈ l. 30) | "Mejorar plan" (`lime` → `action`); l. 25 `indicatorClassName="bg-brand-lime"` → `bg-foreground` |
| `src/components/ads/save-to-collection.tsx` | l. ≈158 "Mejorar plan" (`lime` → `action`); l. ≈219 "Guardar" del diálogo → `action` |
| `src/components/collections/collection-name-dialog.tsx` (≈ l. 107) | "Guardar"/submit → `action` |
| `src/app/(app)/settings/keys/page.tsx` (≈ l. 137) | "Guardar" → `action` |
| `src/components/shopify/connect-shopify-card.tsx` (≈ l. 75–78) | "Conectar con Shopify": quita `bg-platform-shopify text-white …` y usa `variant="action"` |
| `src/app/(app)/ads/[id]/page.tsx` (≈ l. 54) | "Generar variante" (`lime` → `action`) |
| `src/components/generator/generator-client.tsx` (≈ l. 198–205) | "Generar imagen" → `action` |
| `src/app/onboarding/page.tsx` (≈ l. 205) y submit principal de `src/components/auth/login-form.tsx` | CTA principal → `action` |

Todo lo demás queda monocromo: no añadas `action` en otros sitios ni toques más clases.

## 7. Grep residual (app entera **y** `/collections`, `/shopify`, `/generator`)
Los tres primeros `rg` tienen que salir **vacíos**. El de `Winsignal` va **sin** `-i` (busca la s minúscula prohibida; "WinSignal" no coincide):
```bash
cd apps/web
OLD='adradar|#2DCA02|#9CFD00|#00F537|#72FD4E|#AAFE24|#EDFBE8|hsl\(107 98% 40%\)|hsl\(83 100% 50%\)|oklch\(0\.86 0\.24 142\)|oklch\(0\.55 0\.18 145\)|font-inter'
VIOLET='#A855F7|#E879F9|#8B5CF6|#F472B6|#C084FC|#1A1025|#2A1840|303\.9|322\.16|292\.72|349\.76'
rg -n -i "$OLD|$VIOLET" src
rg -n "Winsignal" src
rg -n -i "$OLD|$VIOLET|\bRadar\b" "src/app/(app)/collections" "src/app/(app)/shopify" "src/app/(app)/generator" \
  src/components/collections src/components/shopify src/components/generator
rg -n 'variant="lime"|text-brand-lime|bg-brand-lime|text-black|bg-white\b' src --glob '!src/app/(dev)/**'
```
- En el tercero, `Radar` solo se tolera como icono de una función, nunca como logo.
- El cuarto es de revisión: `variant="lime"` no debería quedar; `text-black`/`bg-white` en dark se **reportan**, y solo se corrige texto negro sobre fondo oscuro (`text-foreground`).

## Criterios de aceptación
- [ ] `diff src/app/globals.css ../../docs/specs/design/tokens.v4.css` vacío (salvo variables de fuente, documentado). Sin `.dark` y sin clase `dark` en `<html>`.
- [ ] Body en Geist (paquete `geist`), sin `next/font/google` para Inter; `font-mono` = Geist Mono.
- [ ] La app es negro/blanco: fondo y sidebar #000, cards #121212, texto #F5F5F5/#9A9A9A, chips/checkbox/slider blancos. **El único color de marca** es el metal verde en los botones de §6 (gradiente, borde blanco 18 %, glow; hover más brillante).
- [ ] Sidebar, login y ConnectShopifyCard muestran el Pulse Mark mono blanco sobre chip negro y el wordmark "WinSignal". Ningún `Radar` como logo.
- [ ] `/favicon.ico`, `/icon.svg`, `/apple-icon.png` y `/opengraph-image` responden 200 y son mono (blanco sobre negro).
- [ ] Los tres primeros `rg` de §7 salen vacíos; no hay hex nuevos fuera de `globals.css` y `opengraph-image.tsx`.
- [ ] Sin cambios de layout. `git diff --stat` solo toca: `globals.css`, `layout.tsx`, `package.json`/lock; `brand.ts`, `account.ts`, mock de Shopify, `logo.tsx`, `auth-shell.tsx`; `button.tsx` y las líneas de botón de §6; iconos y OG; texto de `login`/`onboarding`.
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && diff src/app/globals.css ../../docs/specs/design/tokens.v4.css; npm run typecheck && npm run lint && npm test && npm run build
```
Manual (`npm run dev`): `/ads`, `/ads/[id]`, `/login`, `/onboarding`, `/collections`, `/shopify`, `/generator`, `/settings/keys`; logo en sidebar, favicon en la pestaña y hover/focus/disabled del botón `action`.

## NO tocar
- Layout, sidebar, topbar, grids, densidad, radios ni componentes `ui/*` salvo `button.tsx` (§6). Rutas, API, `lib/{supabase,shopify,ai}`, workers ni supabase.
- Nombres de tokens y clases (`brand-lime`, `brand-subtle`… siguen existiendo como alias neutros). No renombres archivos.
- Ni `next-themes` ni otra dependencia aparte de `geist`. Nada de fuentes por CDN. Ni violeta, ni fucsia, ni coral.

> Nota: los `--glob '!_reference/**'` originales se quitaron; `apps/web/_reference` fue eliminado en chore/cleanup-2026-11-05.
