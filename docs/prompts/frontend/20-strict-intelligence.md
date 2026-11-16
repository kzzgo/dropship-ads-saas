# 20 — Fidelidad visual estricta, solo fase Intelligence

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`, PR #47 (https://github.com/kzzgo/dropship-ads-saas/pull/47), sobre el HEAD actual de esa rama (esperado: `036d76a9a2851990b163da4f48cf89940e848f05`, o el que esté en `origin/feat/ui-amicro`; si avanzó, `git pull --ff-only`). Es una sesión de continuación. No partas de main ni de `feat/landing-v4`. No deshagas el trabajo de 18e/18f/19 (footer legal, `/privacy` y `/terms` con `noindex`, enlaces del login, email placeholder fuera de las vistas, year fijo 2026, pricing 49/499 USD, bundle/a11y de Amicro, hero fiel a la referencia y `docs/specs/landing/hero-spec.md`) salvo lo imprescindible para Intelligence.

**ESTA SESIÓN ES SOLO LA FASE INTELLIGENCE.** No empieces Ad Library, Create & Test, animaciones de secciones ni el paso responsive. El brief completo se copia abajo como fuente de verdad (también para fases posteriores), pero aquí solo ejecutas Intelligence (paso 2 / corrección de Intelligence del brief). Cuando la sección cuadre, paras.

Modo: **FIDELIDAD VISUAL ESTRICTA**. La fuente de verdad visual es:

`/workspace/screenshots/k-refs/catchr-landing-ref-v2.png`

(el brief indica que es la misma que `catchr-landing-ref-chatgpt.png`).

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). No mergees el PR ni `#35`. Sin force-push, sin vídeo, sin imprimir tokens. No toques `BRAND_NAME`, `apps/web/src/lib/brand.ts`, `apps/web/public/brand/`, `favicon.svg` ni `pulse-mark-mono.svg`. No vuelven el FAQ ni el marquee. No toques el año fijo del footer. No edites `brand.ts`.

`git fetch`. Confirma que estás en `feat/ui-amicro`. Si `origin/main` avanzó y el merge es limpio, `git merge origin/main`.

---

## Brief strict-mode de k (COPIADO ÍNTEGRO, no resumir ni editar)

El bloque siguiente es el brief completo de k, tal cual está en `/workspace/screenshots/k-refs/catchr-strict-mode-2026-11-16.md`. Intégralo como requisitos. La única restricción de alcance es la de esta sesión: **solo Intelligence**; no implementes aún las fases 3–6 ni retomas el Hero salvo lo imprescindible.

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

## Instrucciones de esta sesión (además del brief)

### (1) Especificación técnica ANTES de codificar

Antes de cambiar código, analiza la imagen de referencia (`/workspace/screenshots/k-refs/catchr-landing-ref-v2.png`) y extrae una especificación técnica en **píxeles para un viewport de 1440×900** (y, si hace falta, el recorte de la sección completa a 1440 de ancho, aunque no quepa entera en 900 de alto): etiqueta **INTELLIGENCE** (en la pasada del hero quedó unos **30 px más arriba** de lo que toca; mídalo con precisión), titular («Your market. / In focus.»), párrafo, enlace «Explore intelligence →», layout del dashboard (columnas, filas, gap, radios, bordes), selector «Last 30 days», tabs/botones Your store · Competitors · Industry, bloque Total Revenue (cifra, variación, gráfica), ranking Top Competitors (avatares, nombres, cifras, % lima), cards Key Metrics (CTR / CPC / ROAS) y el indicador de barras lima, tamaños y espaciados, y la posición de la sección respecto al hero (separador, padding).

Guárdala en **`docs/specs/landing/intelligence-spec.md` dentro de esta rama** (`feat/ui-amicro`, monorepo; no en `saas-docs`). Puedes apoyarte en `docs/specs/landing/hero-spec.md` (ya en la rama) para alinear el origen Y y el frame, pero no la reescribas. Esta spec es la guía de implementación; no improvises medidas.

### (2) Intelligence: acercarla a la referencia

Implementa la sección Intelligence (`apps/web/src/components/marketing/intelligence.tsx` y lo que cuelgue de ella; el wrapper está en `section.tsx` / `page.tsx`) para que quede prácticamente idéntica a la referencia, siguiendo la spec y el brief:

- **Gráfica de revenue claramente visible:** línea lima (`#C8FF45`), grid sutil, degradado suave debajo de la línea, y **punto final visible**. Debe llenar su contenedor. El brief lo marca como corrección explícita (hoy se ve incompleta o ausente).
- **Dashboard sin huecos vacíos:** todas las celdas rellenas como en la referencia (revenue + chart, Top Competitors, Key Metrics, barras lima). Mejor equilibrio, menos espacio muerto; debe parecer un producto de analítica premium terminado.
- Las cifras de demostración siguen marcadas sutilmente como **Example data** (`SampleTag` o el equivalente actual). No inventes stats de clientes reales; son datos de ejemplo, pero visualmente deben coincidir con la referencia (Revenue $482,930, +12.4 %, competidores, CTR / CPC / ROAS, etc.) y llevar esa etiqueta.
- Corrige la posición de la etiqueta INTELLIGENCE (hoy ~30 px demasiado arriba) y el resto de tipografía/espaciados según la spec (titular, párrafo, link lima «Explore intelligence →»).
- Paleta del brief: fondo `#080808`, texto `#F5F5F5` / `#929292`, acento `#C8FF45`, bordes `rgba(255,255,255,0.12)`. UI rectangular mínima, sin colores nuevos, sin glassmorphism excesivo ni cards decorativas nuevas.
- Conserva la a11y de 18f (botones con `aria-pressed` en lugar del tablist incompleto), salvo que la referencia exija un ajuste visual que puedas hacer sin volver al tablist roto.
- Amicro solo donde **no rompa la fidelidad**. Fidelidad > creatividad.
- **No toques el Hero salvo lo imprescindible.** No reabras `hero.tsx` / `filament-sphere.tsx` / `nav.tsx` ni `docs/specs/landing/hero-spec.md`. Si hace falta un ajuste mínimo en `section.tsx` (padding compartido) para colocar la etiqueta o el dashboard, comprueba que Intelligence sigue asomando bajo el hero a 1440×900 como en la referencia y en `hero-spec.md` (hoy asoma 225 px). No rediseñes Ad Library ni Create & Test.

### (3) Validación visual obligatoria (capturas internas)

Levanta la app (`next build` + `start`, o `dev`, con el env dummy de CI: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_USE_MOCKS=true`). Instala Playwright y Chromium si hace falta (en la pasada del hero quedó Playwright en `/tmp/pw`, fuera del repo: reutilízalo si sigue ahí). **No añadas Playwright como dependencia permanente** de la app, y **nunca subas capturas al repo**.

Captura con Playwright a **1440×900**, haciendo **scroll a la sección Intelligence** (`#intelligence` o el offset que corresponda) y compara con el **recorte equivalente de la referencia** (misma ventana: la sección Intelligence a 1440 de ancho, recortada como se vería tras el scroll). Compara visualmente (puedes leer ambas imágenes). Si es posible, haz también un **diff de píxeles** de esa zona. Lista las diferencias (layout, tamaños, spacing, tipo, gráfica, celdas vacías, etiqueta). Corrige y repite hasta que cuadre, **máximo unas 6 iteraciones**.

Las capturas son **solo internas de validación**: guárdalas en `/workspace/screenshots/internal/strict-intelligence/` (fuera del repo). Nunca en el git, no las mandes a nadie, no las adjuntés al PR, no las pongas en el cuerpo del PR. Un nombre por iteración (p. ej. `intelligence-1440x900-iter0.png` de partida, `intelligence-1440x900-iter1.png`, diffs `intelligence-diff-iterN.png`) y deja la última claramente identificable (`intelligence-1440x900-final.png` y `intelligence-diff-final.png`). Guarda también el recorte de referencia usado para el diff (p. ej. `ref-intelligence-1440.png`).

Anota el **porcentaje de píxeles distintos (o la métrica del diff) inicial y final**, para el reporte.

Al terminar, apaga el servidor de next que hayas levantado.

### (4) Verificación y entrega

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

Commits pequeños. Incluye `docs/specs/landing/intelligence-spec.md` en la rama. `git push` normal a `origin feat/ui-amicro` (sin force). Actualiza el cuerpo del PR #47 con `gh pr edit` (fase Intelligence estricta, archivos tocados, diferencias corregidas, lo que aún difiere de la referencia, diff inicial y final en %, verificación; **sin incrustar capturas ni rutas internas**). No mergees. No empieces Ad Library.

Al final resume: SHA de HEAD, archivos tocados, diferencias corregidas, lo que aún difiere respecto a la referencia, el diff inicial y el final (métrica), la ruta de la última captura interna (solo en tu resumen final, no en el PR), y el resultado de tsc/vitest/lint/build.
