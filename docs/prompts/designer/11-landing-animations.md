# 11 — Landing pública WinSignal v3 + animaciones + confeti de login

> Una sola sesión de Claude Code. Lanza el CTO. Rama: `feat/landing-winsignal` desde `origin/main` (⊇ 4c93bfd).
> Reglas comunes: [00-README.md](00-README.md) (Next 16: lee `apps/web/AGENTS.md` y `node_modules/next/dist/docs/` antes de usar routing/params/fonts; `params`/`searchParams` son Promises; cero hex en JSX/TSX salvo donde se indica).

## Fuente
- Landing v3 del CMO: `/workspace/branding/landing-v3/` → `index.html`, `styles.css`, `main.js`, `assets/`, `RUTAS.md` (y `screenshots/` como referencia visual).
- No reutilizar `/workspace/branding/landing/` (v1 violeta).
- Tokens: `apps/web/src/app/globals.css` (= `docs/specs/design/tokens.v4.css`, dark B/N). Fuente Geist (`geist` ya instalado).

## a) Portar la landing a `apps/web` como ruta pública `/`
1. `RUTAS.md` no define otra ruta → la landing vive en **`/`** (`src/app/(marketing)/page.tsx` + `(marketing)/layout.tsx` propio, sin AppShell). Hoy `/` redirige a `/ads`: sustituir ese redirect por la landing. Si hay sesión, la landing puede mostrar "Ir al panel" → `/ads` en el nav (sin redirigir automáticamente).
2. Secciones como componentes React en `src/components/marketing/` (nav, hero, marquee, qué hace, cómo 01–04, por qué, señales/ad-cards, precios, FAQ, CTA final, footer). Copy idéntico al HTML (español, casing **WinSignal**).
3. CSS: traducir `styles.css` a Tailwind v4 + tokens existentes. Si algún efecto necesita CSS propio, ponlo en `src/app/(marketing)/landing.css` usando variables de `globals.css` (sin hex nuevos salvo los del metal).
4. Paleta: negro/blanco + **verde metálico `#C8F54A → #8FCE00` solo en CTA `action`** (usa `<Button variant="action">`). Nada violeta/fucsia, nada `AdRadar`.
5. Assets: copiar `assets/*.svg` a `apps/web/public/brand/`. Reutiliza `PulseMark` (`components/layout/logo.tsx`) donde se pueda.
6. CTAs: "Empezar" / "Probar gratis" → `/login`; precios → `/login?plan=…` (sin Stripe).
7. No romper: middleware (rutas `(app)` protegidas, `/login`, `/auth/callback`, `/onboarding`), `/api/**`. `/` debe ser pública (añádela a las públicas del middleware si hiciera falta).
8. Metadata de la landing (title/description/OG) desde `@/lib/brand`.

## b) Animaciones (estilo desmodus.co, código propio)
Componentes cliente pequeños en `src/components/marketing/fx/`, **sin librerías pesadas** (nada de framer-motion/GSAP/three):
- `AnimatedBackdrop`: glows/luces suaves B/N detrás del hero (CSS gradients animados o canvas 2D ligero; pausar si la pestaña no es visible).
- `CursorSpotlight`: brillo radial que sigue al cursor (CSS var `--x/--y` vía `pointermove` + `requestAnimationFrame`; desactivado en pointer: coarse).
- `Reveal`: wrapper con IntersectionObserver (fade + translate 8–16 px, una vez).
- Portar las animaciones propias de v3 (radar/rings/sweep CSS) y `main.js` (lo que haga) a React.
- **`prefers-reduced-motion: reduce`**: sin movimiento; contenido visible al instante (Reveal no oculta nada; SSR renderiza el contenido visible y solo se anima si JS + no reduced-motion). Soporta `?reveal=1` como en v3 para forzar visibilidad.

## c) App: confeti de login + microanimaciones del Button `action`
1. Instalar `canvas-confetti` (+ `@types/canvas-confetti` en devDependencies). Cargarlo con `import()` dinámico solo al dispararse.
2. Confeti verde metálico (`#C8F54A`, `#8FCE00` y una variante, p. ej. `#E8FF8A`) **una sola vez por login correcto**:
   - password: tras `signInWithPassword` OK → `sessionStorage.setItem("ws:login-celebrate","1")` antes de navegar.
   - magic link y Google: `/auth/callback` añade `?welcome=1` al redirect final (respetando `next`).
   - Un componente cliente `LoginCelebration` montado en el layout `(app)` lee el flag o el query, lanza el confeti, y **limpia** (borra la clave y quita `welcome` de la URL con `router.replace` sin recargar). Nunca en cada carga de página.
   - Respetar `prefers-reduced-motion` (no lanzar).
3. `Button variant="action"`: hover con sheen/brillo y `-translate-y-px`; `active:scale-[0.98]`; transición 150–200 ms; todo bajo `motion-safe:` (o desactivado con `motion-reduce:`).

## d) Criterios de aceptación
- `cd apps/web && npm run typecheck && npm test && npm run build` en verde; `npm run lint` sin errores nuevos (hoy 5 preexistentes).
- Tests: al menos uno del helper de "celebrar una vez" (flag/query → true una vez y se limpia) y uno del callback añadiendo `welcome=1` si es fácil de aislar.
- Grep de marca vacío en `apps/web/src` y `apps/web/public`:
  `rg -n -i "adradar|winsignal" | rg -v WinSignal` (los nombres de archivo de assets van en `public/brand/` renombrados sin "winsignal" en minúscula, p. ej. `pulse-mark-mono.svg`, `favicon.svg`),
  y sin `#A855F7|#E879F9|#C084FC|#8B5CF6|#F472B6|#7C3AED|purple-|violet-|fuchsia-|#2DCA02|#9CFD00|#72FD4E`.
- `canvas-confetti` y `@types/canvas-confetti` en `apps/web/package.json` y `package-lock.json`.
- Resumen final: ruta de la landing, partes de v3 no portadas y qué revisar en navegador.

## Restricciones del CMO (obligatorias)
1. **El copy no se reescribe.** `index.html` es la fuente (hero, benefits, cómo, por qué, señales, pricing, FAQ, CTA, footer): solo cambia el markup a Next, nunca el tono ni las frases. Tagline fija: «Encuentra la señal. Ignora el ruido.». Siempre **WinSignal** con S mayúscula. Si algo del copy choca con routing o i18n, repórtalo en el resumen, pero no lo cambies.
2. **No portar** `RUTAS.md` ni `screenshots/` a `apps/web`. Solo HTML, CSS, JS y assets como referencia.
3. **Nada** de `/workspace/branding/landing/` (versión violeta).
4. Tokens: canvas `#000`, texto `#F5F5F5` (nunca `#fff` en el copy). Verde metálico `#C8F54A → #8FCE00` solo en CTA de acción. Glows y hairlines en B/N. Geist con `next/font` + paquete `geist`, **sin CDN**. Animaciones propias: no copiar código de desmodus.
5. La imagen OG **no** lleva verde.
