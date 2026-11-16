# 21 — Fidelidad visual estricta, página completa

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`, PR #47 (https://github.com/kzzgo/dropship-ads-saas/pull/47). El HEAD visual de partida (y las capturas de k) es `036d76a`. Puede haber commits locales no pusheados: un merge de `origin/main` y `docs/specs/landing/intelligence-spec.md` de una sesión 20 que se abortó a mitad; el código a medias de esa sesión se descartó y no se ha pusheado. Si `origin/feat/ui-amicro` avanzó, `git pull --ff-only`. Es una sesión de continuación. No partas de main ni de `feat/landing-v4`. No deshagas el trabajo de 18e/18f/19 (footer legal, `/privacy` y `/terms` con `noindex`, enlaces del login, email placeholder fuera de las vistas, year fijo 2026, bundle/a11y de Amicro, `docs/specs/landing/hero-spec.md`) salvo lo que exijan las diferencias de k de abajo.

k está muy enfadado con el estado actual (`036d76a`). Esta sesión **sustituye** la fase Intelligence aislada: trabajas la **página completa** (Hero, Intelligence, Ad Library, Create & Test, CTA final) hasta que, a simple vista, parezca la misma web que la referencia. Cuando cuadre, paras. No hace falta el paso responsive de varios viewports en esta sesión.

Modo: **FIDELIDAD VISUAL ESTRICTA**. Fuentes de verdad, que debes **abrir y comparar lado a lado** (puedes leer las imágenes):

- Referencia: `/workspace/screenshots/k-refs/catchr-landing-ref-v2.png` (el brief indica que es la misma que `catchr-landing-ref-chatgpt.png`).
- Capturas actuales de k (HEAD `036d76a`), en `/workspace/screenshots/k-refs/current-036d76a/`:
  - `1-hero-intelligence.png`
  - `2-adlibrary-createtest.png`
  - `3-final-cta.png`

Las diferencias listadas más abajo son **literales de k** y, donde choquen con el brief (p. ej. el brief menciona tres tabs Your store / Competitors / Industry; k pide ahora un solo dropdown), **priman las diferencias de k**.

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). No mergees el PR ni `#35`. Sin force-push, sin vídeo, sin imprimir tokens. No toques `BRAND_NAME`, `apps/web/src/lib/brand.ts`, `apps/web/public/brand/`, `favicon.svg` ni `pulse-mark-mono.svg`. No vuelven el FAQ ni el marquee. No toques el año fijo del footer. No edites `brand.ts`. El pricing confirmado sigue siendo Starter $49/mo · Pro $499/mo · USD, pero ya no como línea suelta (ver CTA final).

`git fetch`. Confirma que estás en `feat/ui-amicro`. Si `origin/main` avanzó y el merge es limpio, `git merge origin/main`.

---

## Brief strict-mode de k (COPIADO ÍNTEGRO, no resumir ni editar)

El bloque siguiente es el brief completo de k, tal cual está en `/workspace/screenshots/k-refs/catchr-strict-mode-2026-11-16.md`. Intégralo como requisitos, con la salvedad de que las diferencias literales de la sección siguiente tienen prioridad.

<<<BEGIN STRICT-MODE BRIEF>>>
# CATCHR — STRICT VISUAL IMPLEMENTATION MODE (k, 16 nov 2026, 14:59)

Reference image (source of truth): /workspace/screenshots/k-refs/catchr-landing-ref-v2.png (same as catchr-landing-ref-chatgpt.png)
k's complaint: "no has seguido para nada las indicaciones y la landing no se parece en nada a lo que te he propuesto".

NOT a creative redesign. REPRODUCE the reference as closely as possible. Do not reinterpret, simplify, replace, or introduce a generic SaaS aesthetic. Visual fidelity > creativity.

## Work order (mandatory phases)
1. Hero practically identical
2. Fix Intelligence
3. Implement Ad Library
4. Implement Create & Test
5. Animations (ONLY after the static design matches)
6. Responsive optimization (1440, 1280, 768, 390; adapt layout, don't just shrink)

Recommended step 0: before coding, extract a technical design spec from the reference (px measurements, positions, type sizes and weights, spacing, proportions, dashboard dims, image aspect ratios) so there is no room for interpretation.

## Step 1 — Analyze before coding
Inspect project structure, framework, deps, components, styles, current page, assets. Then analyze the image: section dimensions/proportions, alignment, type sizes/weights, spacing, backgrounds, border positions, dashboard dims, image aspect ratios, positioning.

## Step 2 — Structure
01 HERO: full-width black. Nav: CATCHR logo left, minimal nav centered (Product, Ad Library, Intelligence, Pricing), small OUTLINED "Get started →" button right. Left: oversized headline "Find what sells. / Make it yours.", supporting text, two horizontal CTAs (lime "Start for free →", outlined "Watch demo ▷"). "Scroll to explore" indicator bottom-left. Right: large abstract spherical wireframe, thin luminous filaments, WHITE light with a subtle lime focal point (horizontal lime flare at center), center-right. No gradient/blob/3D icon/dashboard instead.
02 INTELLIGENCE: two columns. Left: uppercase label INTELLIGENCE, "Your market. / In focus.", short paragraph, lime text link "Explore intelligence →". Right: large realistic dashboard: date selector "Last 30 days", tabs (Your store / Competitors / Industry), Total Revenue with lime line chart, Top Competitors ranking with avatars and lime growth %, Key Metrics CTR / CPC / ROAS cards, small lime bar indicator.
03 AD LIBRARY: two columns. Left: label AD LIBRARY, "See what's / already working.", paragraph, lime link "Explore ad library →". Right: filters row (All formats, All industries, Top performers) + search input; horizontal row of 4 ad cards: large image, small lime status label (Scaling / Top performer / New), metrics underneath (CTR, CPC, ROAS). Monochrome editorial fashion / product photography (hoodie model, white sneaker, video with play button, black tote bag).
04 CREATE & TEST: two columns. Left: label CREATE & TEST, "From insight / to iteration.", paragraph, lime CTA button "Start catching winners →". Right: interface with "Generate variations" panel (prompt box + lime Generate button), "Variants" with 3 thumbnails, large central ad preview, "Testing..." indicator with lime dot, CTR / ROAS / Spend metrics with small lime sparklines.
Thin full-width horizontal separators between sections.

## Step 3 — Visual language
Background #080808, primary text #F5F5F5, secondary #929292, accent #C8FF45, borders rgba(255,255,255,0.12). Predominantly black, high contrast, minimal, editorial, restrained. Large lightweight type. NO purple/blue gradients, excessive glassmorphism, large rounded cards, generic AI illustrations, heavy shadows, floating pills, generic hero layouts, decorative extras.

## Step 4 — Animation (after static matches)
Hero: headline line-by-line reveal, sphere slow rotation, subtle mouse parallax, lime focal point gently pulses. Sections: scroll reveal with slight upward movement, staggered dashboard elements, graph lines draw progressively, ad images reveal through subtle clipping. Timings: micro 200ms, hover 250ms, headline 800ms, sections 800ms, complex 1200ms. Smooth cubic-bezier.

## Step 5 — Rules
Existing framework, no architecture change, no unnecessary new deps, don't touch unrelated functionality, no single screenshot as the site, real HTML/CSS components, appropriate assets for sphere and ad imagery, responsive.

## Step 6 — Visual validation (MANDATORY)
Run the project, open in a browser (Playwright etc.), full-page screenshot at 1440x900, compare against the reference, list differences (layout, sizing, spacing, type, composition), fix, re-screenshot, repeat until as close as reasonably possible. Not done just because it works; it must LOOK like the reference. (These are internal validation screenshots; do NOT send screenshots to k.)

## Correction pass (on the current implementation, targeted, no rebuild)
HERO: reduce height to ~85-90% of current on desktop. Keep headline typography, weight and line breaks. Sphere: diameter -20-25%, slightly more toward the center, brightest focal point centered, FAR fewer green filaments, most filaments white or very subtle grey, lime ONLY around the central focal point, less overall glow, no clipping on the right edge. Delicate, almost scientific wireframe; current one is too dense and too green.
HERO SPACING: fix nav-to-content spacing, sphere position relative to headline, space below CTAs, scroll indicator position, total hero height. Next section must become visible at about the same relative position as in the reference.
INTELLIGENCE: dashboard looks incomplete. Fix the missing revenue chart: visible lime line, subtle grid lines, very subtle gradient under the line, fills its container, clearly visible endpoint dot. Better balance, less empty space inside the dashboard. Keep competitor ranking and metric cards. Must look like a finished premium analytics product.
GENERAL: keep the palette, white type, thin grey borders, minimal rectangular UI. No new colors, gradients, cards, decorative graphics, typography or section compositions.

## Report back
1. Files modified. 2. Visual differences corrected. 3. Elements that still differ from the reference.
<<<END STRICT-MODE BRIEF>>>

---

## Diferencias literales de k (prioridad sobre el brief si hay conflicto)

Compara las capturas de `current-036d76a/` con la referencia, lado a lado, y corrige exactamente esto:

### HERO

La esfera **NO es 3D** (decisión de k): canvas 2D animado, **sin Three.js**.

Hoy parece un **globo terráqueo** (círculo exterior duro y rejilla de meridianos y paralelos). En la referencia son **cientos de filamentos finos y curvos**, como un ovillo o una lámina de hilos, **sin contorno duro**, con una **banda curva que cruza en diagonal**, un **destello lima horizontal en el centro**, un **halo suave** y un **reflejo o suelo tenue debajo**. Va **arriba a la derecha y más grande respecto al titular** que ahora.

Sigue en `apps/web/src/components/marketing/filament-sphere.tsx` (o el canvas 2D que lo sustituya). Respeta `prefers-reduced-motion` (frame estático). No instales Three.js ni un renderer 3D.

### INTELLIGENCE

- Un solo dropdown **«Last 30 days»** (no tres pestañas Last 7 / Last 30 / Last 90, ni las tabs Your store / Competitors / Industry).
- **Top Competitors** con avatares con **FOTO** y **solo 3** (hoy hay 4 y las iniciales NO / ZE / AU / TE).
- **Key Metrics** con número + delta, **sin sparklines**.
- La barra de la derecha **sin el título «Weekly ROAS»**.
- Revenue con **línea lima**, **grid sutil**, **degradado** debajo y **punto final** visible, y **sin huecos vacíos**.
- **Quitar la insignia EXAMPLE DATA** de dentro de la UI y poner, **bajo cada dashboard o mockup**, una nota minúscula en gris **«Illustrative data»**. Lo mismo en **todas** las secciones (Intelligence, Ad Library, Create & Test).

### AD LIBRARY

- El titular sale **cortado** (solo «See what's», falta «already working.»): es un **bug** y hay que arreglarlo. El titular completo es «See what's / already working.» en dos líneas, como en la referencia.
- **Fuera** el carrusel 3D cover-flow, el toggle **Spread/Grid** y el «**8 ads**».
- Tiene que ser una **FILA HORIZONTAL DE 4 TARJETAS** como en la referencia: foto grande vertical, etiqueta lima pequeña (**Scaling / Top performer / New**) y métricas CTR/CPC/ROAS debajo. Encima, los filtros (All formats, All industries, Top performers), y la búsqueda a la derecha.
- **Borrar `card-cover-flow`** si queda sin uso (y actualizar `THIRD_PARTY_NOTICES.md`). Quita también el arte vectorial placeholder (`ad-art.tsx` o similar) si ya no se usa.

### FOTOS REALES

Buscar fotos de **Unsplash o Pexels** con licencia libre (**comprobar la licencia de cada foto en su página**, no la des por hecha). Parecidas a la referencia:

- modelo con hoodie de perfil
- zapatilla blanca
- modelo de cuerpo entero con botón de play (vídeo)
- tote bag negra

Para **Create & Test**: una figura con capucha grande para el preview y 3 thumbnails (pueden reutilizar las de la librería si encajan, más la figura con capucha).

Todo en **blanco y negro**, procesado en el propio archivo (con `sharp` o similar; `sharp` puede ser una dep de desarrollo o un one-off, no hace falta dejar un pipeline si no aporta), **optimizado a webp** con un tamaño razonable, guardado en `apps/web/public/landing/`. Añadir `apps/web/public/landing/CREDITS.md` con **autor, URL y licencia** de cada foto (tal como figuran en la página de la foto). Usar **`next/image`**. No uses fotos de licencia dudosa ni inventes créditos. Los avatares de Top Competitors también deben ser fotos reales (retratos, B/N), acreditadas igual.

### CREATE & TEST

La estructura se queda (panel Generate variations + botón lima Generate, Variants con 3 thumbnails, preview central grande, «Testing...» con punto lima, métricas CTR / ROAS / Spend con sparklines lima), pero **con las fotos reales** (no el arte plano de camiseta/zapatilla/bolsa). Nota «Illustrative data» bajo el mockup, no la insignia EXAMPLE DATA dentro.

### CTA FINAL

No sale en la referencia. Hazlo **compacto**, en el mismo lenguaje visual (paleta, tipo, bordes finos), **sin el hueco enorme** ni la **línea suelta de pricing**. Si el pricing tiene que estar (Starter $49/mo · Pro $499/mo · USD, confirmado), que vaya **integrado y discreto**. El footer legal mínimo (© 2026, Privacy, Terms) se queda debajo.

### Amicro

Solo donde **no rompa la fidelidad**. Fidelidad > creatividad. Si cover-flow, un chart o un efecto aleja la página de la referencia, quítalo o apágalo en la landing.

---

## Validación visual obligatoria (capturas internas)

Levanta la app (`next build` + `start`, o `dev`, con el env dummy de CI: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_USE_MOCKS=true`). Reutiliza Playwright de `/tmp/pw` si sigue ahí; instálalo con Chromium si hace falta. **No añadas Playwright como dependencia permanente** de la app, y **nunca subas capturas al repo**.

Captura con Playwright a **1440×900 de la PÁGINA COMPLETA (`fullPage`)**. Compárala con la referencia **sección por sección** (Hero, Intelligence, Ad Library, Create & Test; el CTA final no está en la referencia, valídalo como compacto y coherente). Puedes leer las imágenes. Si se puede, un diff de píxeles por sección. Lista las diferencias, corrige y repite **hasta que a simple vista parezcan la misma web**. No hay un tope rígido, pero sé razonable: **unas 10 iteraciones**.

Las capturas son **solo internas**: guárdalas en `/workspace/screenshots/internal/strict-full/` (fuera del repo). Nunca en el git, no las mandes a nadie, no las adjuntés al PR, no las pongas en el cuerpo del PR. Nombra las iters (`full-1440-iter0.png`, recortes por sección, diffs) y deja la última claramente identificable: `full-1440-final.png`.

Al terminar, apaga el servidor de next que hayas levantado.

---

## Verificación y entrega

En `apps/web`, igual que CI:

```bash
npx tsc --noEmit
npx vitest run
npm run lint   # baseline aceptada: 4 errores y 8 warnings; no la empeores
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co \
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key \
NEXT_PUBLIC_APP_URL=http://localhost:3000 \
NEXT_PUBLIC_USE_MOCKS=true \
npm run build
```

Commits pequeños. **Un único `git push` al final**, con todo, a `origin feat/ui-amicro` (sin force). Si te quedas sin uso a mitad de sesión, haz push **solo si compila** (tsc + build) y decláralo en el resumen. Actualiza el cuerpo del PR #47 con `gh pr edit` (página completa, archivos, fotos y licencias, diferencias corregidas por sección, lo que aún difiere, verificación; **sin incrustar capturas ni rutas internas**). No mergees.

Al final resume: SHA de HEAD, archivos tocados, fotos usadas con su licencia, diferencias corregidas por sección, lo que aún difiere, la ruta de la última captura full-page interna (solo en tu resumen final, no en el PR), y el resultado de tsc/vitest/lint/build.
