# Designer-10 — Rebrand a Winsignal (solo piel: tokens dark, fuente, marca, logo, favicon y OG)

**Rama sugerida:** `feat/design-rebrand-winsignal` · **Se lanza sobre `main` con los PRs #5–#12 integrados** (FE-01…04, designer 01–09, INT-B y generador) · **Fuente:** brief CMO v2 "Winsignal × Desmodus dark" (05/11/2026), que sustituye a Signal Violet.
**Alcance cerrado:** tokens de marca dark en `:root`, quitar `dark`/`.dark`, fuente Geist, logo, `brand.ts`, favicon/OG y grep residual. Nada de layout, componentes ni features.

## 0. Verifica antes de editar
Las rutas de este prompt se han sacado de las ramas de los PRs (05/11). Antes de tocar nada, confírmalas en `main`:
```bash
cd apps/web
ls src/app/globals.css src/app/layout.tsx src/lib/brand.ts src/components/layout/logo.tsx src/app/favicon.ico
rg -n "Logo\b|BRAND_NAME|\bRadar\b" src
rg -n "\.dark|custom-variant dark|font-inter|next/font|\"dark\"" src
```
Si una ruta se ha movido, localízala con `rg` y edita esa; **no crees duplicados**. Si `main` ya trae parte del cambio, no la toques.

## Leer
- `docs/specs/design/tokens.v4.css`: fuente de verdad (oklch, dark en `:root`, sin `.dark`). También `docs/specs/design/README.md` §4 y §11.
- `docs/specs/design/logo/`: `winsignal-pulse-mark-mono.svg` (`currentColor`), `winsignal-pulse-mark.svg` (tile con gradiente), `winsignal-favicon.svg`, `favicon.ico` y `apple-icon.png`. El horizontal está en `docs/specs/design/logo-winsignal.svg`.
- `apps/web/AGENTS.md` y, para `next/font`, `icon`, `apple-icon` y `opengraph-image`, `apps/web/node_modules/next/dist/docs/`.

## 1. Tema solo dark: `src/app/globals.css` y `src/app/layout.tsx`
Reemplaza `globals.css` **entero** por `docs/specs/design/tokens.v4.css`. La estructura ya es la del designer 01; cambian el bloque `:root`, `@custom-variant dark`, la fuente de `@theme` y desaparece `.dark`. Con eso:
- La paleta oscura pasa a `:root` y se borra el bloque `.dark { … }`. Esto invierte el "MVP solo light": el MVP es **solo dark**, sin variante clara.
- `@custom-variant dark (&:where(*));` hace que las clases `dark:*` de shadcn apliquen siempre.
- En `layout.tsx`, quita `dark` del `className` de `<html>` si sigue ahí.
- `src/components/ui/chart.tsx` (`THEMES = { light: "", dark: ".dark" }`) no se toca. Si algún `ChartConfig` usa `theme: { light, dark }`, cámbialo por `color: "var(--chart-N)"`.

Tokens (hex → oklch, verificados con ida y vuelta a hex):

| Token | Hex | oklch |
|---|---|---|
| `--brand` (= `primary`, `ring`, `chart-1`, `sidebar-primary`) | #A855F7 | `oklch(0.6268 0.2325 303.90)` |
| `--brand-foreground` (= `primary-foreground`) | #09090B | `oklch(0.1408 0.0044 285.82)` |
| `--brand-hover` / `--brand-bright` | #C084FC | `oklch(0.7217 0.1767 305.50)` |
| `--brand-lime` (acento **fucsia**, = `chart-2`) | #E879F9 | `oklch(0.7477 0.2070 322.16)` |
| `--brand-lime-foreground` | #09090B | `oklch(0.1408 0.0044 285.82)` |
| `--brand-gradient-from` | #8B5CF6 | `oklch(0.6056 0.2189 292.72)` |
| `--brand-gradient-to` / `--brand-neon` | #F472B6 | `oklch(0.7253 0.1752 349.76)` |
| `--brand-subtle` | #1A1025 | `oklch(0.1978 0.0429 304.75)` |
| `--brand-soft` | #2A1840 | `oklch(0.2554 0.0742 302.20)` |
| `--background` / `--canvas` | #09090B | `oklch(0.1408 0.0044 285.82)` |
| `--card` | #121214 | `oklch(0.1831 0.0040 285.99)` |
| `--popover` / `--secondary` / `--muted` / `--accent` | #1C1C22 | `oklch(0.2291 0.0115 285.46)` |
| `--border` / `--input` | #27272A | `oklch(0.2739 0.0055 286.03)` |
| `--foreground` | #FAFAFA | `oklch(0.9851 0 0)` |
| `--muted-foreground` | #A1A1AA | `oklch(0.7118 0.0129 286.07)` |
| `--sidebar` | #000000 | `oklch(0 0 0)` |

**El texto sobre el primario es oscuro, no blanco.** El blanco sobre #A855F7 da 3,96:1 y no llega a AA en texto normal; #09090B da 5,03:1. `success`, `danger`, `warning`, `info`, `promo` y `platform-*` conservan su tono; solo sus `*-subtle` se oscurecen (ya vienen en el archivo).

## 2. Fuente: de Inter a Geist (paquete `geist`, sin CDN)
- Ejecuta `npm i geist` en `apps/web`. Es la única dependencia nueva permitida.
- En `layout.tsx`, quita `Inter` y `Geist_Mono` de `next/font/google`:
  ```tsx
  import { GeistSans } from "geist/font/sans";
  import { GeistMono } from "geist/font/mono";
  // <html lang="es" className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}>
  ```
  `geist` expone `--font-geist-sans` y `--font-geist-mono`, que son las variables que lee `@theme` en `tokens.v4.css`. Compruébalo en `node_modules/geist`; si los nombres no coinciden, ajusta **solo** las tres líneas de fuente de `@theme` y anótalo.
- Geist Mono para métricas entra sola vía `font-mono`. No cambies clases de componentes.
- `font-feature-settings: "cv11", "ss01"` (ajustes de Inter) desaparece con el nuevo `globals.css`.

## 3. `src/lib/brand.ts`
```ts
export const BRAND_NAME = "Winsignal";
export const BRAND_TAGLINE = "Encuentra la señal. Ignora el ruido.";
export const BRAND_SUPPORT_EMAIL = "soporte@winsignal.example"; // INTEGRATION(brand): dominio real pendiente (k)
```
- `metadata` de `layout.tsx` (ya importa `BRAND_NAME` y `BRAND_TAGLINE`): `title` = `` `${BRAND_NAME} — ${BRAND_TAGLINE}` `` y `description` = "Anuncios ganadores de Meta, TikTok y Google, validados con tu Shopify y con creatives de IA.".
- `src/lib/data/account.ts`: el fallback `demo@adradar.example` pasa a `demo@winsignal.example`.

## 4. Logo: `src/components/layout/logo.tsx`
Hoy pinta `Radar` (lucide) en `text-black` sobre `bg-logo-gradient` y acepta `variant: "dark" | "light"` (el sidebar usa `<Logo variant="dark" />`). **Conserva la firma** `{ href, variant, className }` y cambia solo el contenido:
```tsx
// Pulse Mark mono, hereda el color con currentColor (= docs/specs/design/logo/winsignal-pulse-mark-mono.svg)
export function PulseMark({ className }: { className?: string }) {
  return (
    <svg viewBox="16 16 36 32" fill="none" stroke="currentColor" strokeLinecap="round"
      strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M22 20v24" strokeWidth={5} />
      <path d="M30 26c6 0 10 4 10 6s-4 6-10 6" strokeWidth={4} />
      <path d="M30 20c12 0 18 7 18 12s-6 12-18 12" strokeWidth={3.5} opacity={0.9} />
    </svg>
  );
}
```
- Tile: `<span className="grid size-8 place-items-center rounded-lg bg-logo-gradient text-white"><PulseMark className="h-[18px] w-5" /></span>`.
- Wordmark: `<span className="text-lg font-semibold tracking-tight text-foreground">{BRAND_NAME}</span>`.
- El gradiente sale del token `bg-logo-gradient` (#8B5CF6 → #F472B6, 135°). No hace falta `<linearGradient>` ni ids en React.
- `variant` ya no cambia nada porque todo es dark. Mantenlo aceptado e ignorado, con un comentario.
- Exporta `PulseMark` y úsalo donde el logo se copió a mano. `src/components/shopify/connect-shopify-card.tsx` pinta hoy `<Radar className="size-[18px] text-black" />` dentro de un tile: cambia **solo** ese icono por `<PulseMark className="h-[18px] w-5" />` y pon el tile en `text-white`. Repite en cualquier otro `Radar` que actúe de logo.

## 5. Favicon e imagen OG (con gradiente)
| Acción | Ruta | Origen |
|---|---|---|
| sustituir | `src/app/favicon.ico` | `docs/specs/design/logo/favicon.ico` (16/32/48) |
| crear | `src/app/icon.svg` | `docs/specs/design/logo/winsignal-favicon.svg` |
| crear | `src/app/apple-icon.png` | `docs/specs/design/logo/apple-icon.png` (180×180, opaco) |
| crear | `src/app/opengraph-image.tsx` | `ImageResponse` de `next/og`, 1200×630, `alt` "Winsignal — Encuentra la señal. Ignora el ruido." |

Contenido de la OG:
- Fondo `#09090B`.
- Arriba a la izquierda, el SVG de `docs/specs/design/logo/winsignal-pulse-mark.svg` inline a 96 px (tile con `<linearGradient id="ws-og">` #8B5CF6 → #F472B6 y glifo blanco).
- Al lado, "Winsignal" a 64 px, peso 600, en `#FAFAFA`. Debajo, la tagline a 32 px en `#A1A1AA`.
- Abajo, una barra de 8 px con `linear-gradient(90deg,#8B5CF6,#F472B6)`.

Es la **única** excepción a "sin hex" (`ImageResponse` no lee variables CSS): márcala con `// hex: ImageResponse no resuelve tokens`.

## 6. Textos y grep residual
- "AdRadar" literal → `{BRAND_NAME}` en `src/app/login/page.tsx` y `src/app/onboarding/page.tsx`. Solo el texto.
- `src/lib/mocks/shopify.ts`: si sigue existiendo tras INT-B, `adradar-demo.myshopify.com` → `winsignal-demo.myshopify.com`.
- Los dos primeros `rg` tienen que salir **vacíos**: el de toda la app y el de **`/collections`, `/shopify` y `/generator`**.
```bash
cd apps/web
PAT='adradar|#2DCA02|#9CFD00|#00F537|#72FD4E|#AAFE24|#EDFBE8|hsl\(107 98% 40%\)|hsl\(83 100% 50%\)|oklch\(0\.86 0\.24 142\)|oklch\(0\.55 0\.18 145\)|font-inter'
rg -n -i "$PAT" src --glob '!_reference/**'
rg -n -i "$PAT|\bRadar\b" "src/app/(app)/collections" "src/app/(app)/shopify" "src/app/(app)/generator" \
  src/components/collections src/components/shopify src/components/generator
rg -n "text-black|bg-white\b" "src/app/(app)/collections" "src/app/(app)/shopify" "src/app/(app)/generator" \
  src/components/collections src/components/shopify src/components/generator
```
- `Radar` solo puede quedar como icono de una función (p. ej. "Tracker" en el nav), nunca como logo.
- El tercer `rg` es solo para revisar: en dark, `text-black` y `bg-white` pueden quedar invisibles. Lo que salga **se reporta, no se rediseña**. Solo se corrige el texto negro sobre fondo oscuro, cambiándolo por `text-foreground` o `text-primary-foreground`.

## Criterios de aceptación
- [ ] `diff src/app/globals.css ../../docs/specs/design/tokens.v4.css` vacío (salvo el ajuste de variables de fuente, si hizo falta y está documentado). Sin selector `.dark` y sin clase `dark` en `<html>`.
- [ ] La fuente computada del body es Geist, vía el paquete `geist`: sin CDN y sin `next/font/google` para Inter. `font-mono` sale en Geist Mono.
- [ ] La app se ve dark: canvas #09090B, cards #121214, CTA primario #A855F7 con texto #09090B, upsell y "Nuevo" en fucsia, foco violeta.
- [ ] El sidebar, el login y la ConnectShopifyCard muestran el Pulse Mark (tile violeta→rosa con glifo blanco) y el wordmark "Winsignal". No queda ningún `Radar` usado como logo.
- [ ] `/favicon.ico`, `/icon.svg`, `/apple-icon.png` y `/opengraph-image` responden 200.
- [ ] Los dos primeros `rg` de §6 salen vacíos y no hay hex nuevos fuera de `globals.css` y `opengraph-image.tsx`.
- [ ] Sin cambios de layout. `git diff --stat` solo toca:
  - `globals.css`, `layout.tsx` y `package.json`/lock (`geist`);
  - `brand.ts`, `account.ts` y `logo.tsx`;
  - `connect-shopify-card.tsx` (solo el icono);
  - los archivos de icono y OG;
  - el texto de `login`/`onboarding` y el mock.
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && diff src/app/globals.css ../../docs/specs/design/tokens.v4.css; npm run typecheck && npm run lint && npm test && npm run build
```
Manual (`npm run dev`): revisa `/ads`, `/login`, `/collections`, `/shopify` y `/generator` en dark, el logo en el sidebar y la pestaña con el favicon nuevo.

## NO tocar
- Layout, sidebar, topbar, grids, densidad, radios ni componentes `ui/*`. Rutas, API, `lib/{supabase,shopify,ai}`, workers y supabase tampoco.
- Nombres de tokens y clases: `brand-lime` sigue llamándose así aunque ahora sea fucsia. No renombres archivos.
- No instales `next-themes` ni ninguna dependencia aparte de `geist`. Nada de fuentes por CDN.
