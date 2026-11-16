# 18d — Rediseño de la landing según el brief de k (Amicro visible)

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`, PR #47 (https://github.com/kzzgo/dropship-ads-saas/pull/47), sobre el HEAD actual de esa rama (incluye las correcciones 18c: `THIRD_PARTY_NOTICES.md`, cabeceras MIT, Button sin motion estático, PulseDots CSS, blur-text accesible). Es una sesión de continuación: no partas de main ni de `feat/landing-v4`.

**Cambio de dirección de k (prioridad máxima):** k no está contento porque en #47 apenas se nota Amicro. Esta pasada rediseña la landing para que se parezca al brief y a la referencia, y para que Amicro se note de verdad.

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). **#35 queda descartada: no la toques ni la mergees.** Sin force-push, sin capturas, sin vídeo, sin imprimir tokens. No toques `BRAND_NAME`, `apps/web/src/lib/brand.ts`, `apps/web/public/brand/`, `favicon.svg` ni `pulse-mark-mono.svg`. El nombre sigue siendo Catchr (en la UI del nav puede ir en versales como en la referencia, sin cambiar la constante). No mergees el PR.

`git fetch`. Confirma que estás en `feat/ui-amicro`. Si `origin/feat/ui-amicro` avanzó, `git pull --ff-only`. Si `origin/main` avanzó y el merge es limpio, `git merge origin/main`.

## Lectura obligatoria (házla lo primero)

1. Lee **entero** el brief: `/workspace/screenshots/k-refs/catchr-brief-2026-11-16.md`
2. Mira la imagen de referencia con la herramienta Read: `/workspace/screenshots/k-refs/catchr-landing-ref-chatgpt.png`

Esas dos fuentes mandan. El copy de la landing va **exactamente** como en el brief, en inglés. No reutilices el copy en español de la landing actual. Estas reglas **sustituyen** a las de los prompts 18–18c en todo lo que afecte a la landing (paleta, motion, estructura, esfera). Conserva de 18c lo que sigue valiendo: avisos MIT, Button de la app sin motion en variantes que no lo usan, PulseDots CSS, `prefers-reduced-motion`, h1 accesible.

## Dirección visual (resumen del brief; si hay duda, prima el archivo y la imagen)

- Filosofía: futurista, minimal, sofisticado. Casi negro, titulares editoriales grandes y ligeros, bordes y separadores finos, 3D abstracto con buena luz. Nada de plantilla SaaS, gradientes de más, cards muy redondeadas, glows aleatorios ni ruido.
- Paleta de la **landing**: fondo `#080808`, secundario `#101010`, texto `#F5F5F5`, secundario `#929292`, bordes `rgba(255,255,255,0.12)`, acento lima `#C8FF45` (sustituye al verde metálico **en la landing**: CTAs, estados activos, indicadores y métricas clave, con moderación). En la **app**, no cambies la paleta a lima salvo que el brief lo pida (no lo pide).
- Tipografía grotesk grande y ligera, tracking cerrado, labels de sección en mayúscula pequeña. Neue Montreal / General Sans son la referencia, pero **no instales una fuente sin licencia**. Usa Geist (ya está en el proyecto, `geist/font/sans`) u otra grotesk con licencia limpia, a pesos ligeros y tamaños grandes. No cambies la fuente global de la app autenticada si puedes limitar el cambio al layout de marketing.
- Grid de 12 columnas, mucho aire, secciones a ancho completo, layouts asimétricos, separadores horizontales finos entre secciones, radios pequeños o componentes cuadrados.
- Cinco secciones, en este orden, con el copy del brief (incluidos titulares, subtítulos, CTAs y labels):
  1. **Hero.** Nav: logo CATCHR, Product, Ad Library, Intelligence, Pricing, Get started. Titular `Find what sells. / Make it yours.` Texto `Discover winning ads, track stores and launch creative tests.` CTAs `Start for free` y `Watch demo`. Visual: esfera 3D abstracta de filamentos luminosos finísimos con luz lima sutil, como un sistema inteligente procesando información. Rotación lenta, flotación sutil, parallax con el ratón, cambios de luz mínimos, sin loop evidente. **Nunca compite con el titular.** El brief no habla de las partículas de la landing actual: **la esfera manda**; no mantengas `ParticleNetwork` ni el Quiet Radar / `SignalRadar` si estorban a esa composición. `Start for free` / `Get started` siguen yendo a `/login`. Si no hay vídeo de demo real, `Watch demo` no abra un modal inventado: puede hacer scroll a Intelligence o Ad Library (docúmentalo).
  2. **Intelligence.** `Your market. / In focus.` Dashboard sofisticado (revenue, crecimiento, ranking de competidores, CTR, CPC, ROAS y gráficas) que parezca producto, no una ilustración estática. Usa componentes reales (mono charts de Amicro, KPIs), no un screenshot.
  3. **Ad Library.** `See what's / already working.` Grid editorial de ads (estáticos y vídeo, foto de producto, métricas), filtros y búsqueda. **Aquí Amicro tiene que verse:** card spreads o carrusel 3D de verdad (`card-cover-flow`, `card-carousel`, o un spread del repo si acepta nuestro contenido).
  4. **Create & Test.** `From insight / to iteration.` Interfaz para generar variaciones, testear, comparar, monitorizar CTR/ROAS. De nuevo, UI real (tilt, loaders, morphing, charts), no un mock plano.
  5. **Final CTA.** `Stop guessing. / Start catching winners.` Texto `Everything you need to discover, create and test ads that perform.` CTA `Start catching winners` (a `/login`).
- El nav del brief incluye Pricing, pero la estructura son **estas 5 secciones**. No inventes una sexta sección grande. Pricing en el nav puede ir a un ancla discreta en el CTA final o a una línea de precios mínima, sin romper el diseño de 5 bloques. Precios vigentes si los muestras: Starter 49 $/mes y Pro 499 $/mes (USD), como en el producto; no inventes otros.
- **Cifras del dashboard y de los ads del mockup son UI de demostración.** Márcalas de forma sutil pero inequívoca (etiqueta pequeña «Example data» o «Sample»). Que no parezcan resultados reales de clientes. No las presentes como hechos de Catchr.

## Motion (el brief sustituye al ease anterior en la landing)

GSAP no hace falta si ya usamos Motion. Intro ~1,8 s: nav fade 500 ms, titular línea a línea 800 ms, texto sube con fade 600 ms, CTA tras el titular, la esfera se materializa (opacidad + escala). Scroll: fade y subida 20–30 px, dashboard con stagger, gráficas que dibujan líneas, ad cards con clip-path / transiciones cinematográficas. Duraciones del brief: micro 150–250 ms, hover 200–350 ms, texto 600–900 ms, secciones 700–1000 ms, complejas 1000–1400 ms. Ease `cubic-bezier(0.22, 1, 0.36, 1)`. Hover: botones, cards +3 px, bordes un poco más brillantes, imágenes a 1.02, nav elegante. Nada de rebotes excesivos ni movimiento constante que distraiga. **`prefers-reduced-motion` en todo** (esfera estática o un frame, texto estático, sin parallax).

## Amicro tiene que notarse mucho

Antes de integrar, **lista los componentes reales** del repo de Amicro en el SHA fijado `73a6d5c2b28b30ad6f6d98550bb6175cbf51132b` (registry en raw GitHub, p. ej. `https://raw.githubusercontent.com/Subhan-code/Amicro--Micro-transitions-/73a6d5c2b28b30ad6f6d98550bb6175cbf51132b/registry.json` y, para spreads/mono charts que no estén en el registry shadcn, las fuentes en `src/components/cards/` y `src/components/mono-charts/`). No inventes nombres. Elige los que encajan en cada sección del brief e instálalos (raw pinado al SHA si `@amicro/` falla). Unifica a `motion/react`. Cabecera MIT de una línea + SHA en cada archivo nuevo de `components/amicro/`. Actualiza `THIRD_PARTY_NOTICES.md` si añades piezas.

Usa de verdad, no como detalle anecdótico:

- **Buttons** (magnético / spring / press; lima `#C8FF45` en los CTAs de la landing).
- **Text animations** (titulares: blur-in, stagger, reveal).
- **Card spreads o carrusel 3D** en Ad Library (obligatorio si el componente acepta nuestro contenido; quita fotos de Pinterest/Unsplash de las demos).
- **Mono charts** (o dither) en Intelligence y Create & Test, con datos de demostración etiquetados.
- **Tilt 3D** en cards del dashboard / ads / create.
- **Morphing shapes** y **loaders** donde el mockup tiene generación o «Testing…» (p. ej. loader de Amicro en Create & Test).

El **mapeo componente → sección** va en el cuerpo del PR. Si algo no existe en Amicro, no lo inventes; documéntalo.

Puntos del auditor que siguen (no los deshagas):

- `THIRD_PARTY_NOTICES.md` con el MIT completo (copyright exacto `Copyright (c) 2026 SYED  SUBHAN UDDIN`, dos espacios) y el SHA `73a6d5c2b28b30ad6f6d98550bb6175cbf51132b`.
- Cabecera en cada archivo Amicro.
- Motion solo donde haga falta: `LazyMotion+m` o `next/dynamic`. `Button` de la app sin `motion` en las variantes que no lo usan. `PulseDots` en CSS.
- Mide First Load JS de `/` y de una ruta de la app (`/login` o `/ads`) **antes** (el HEAD actual, post-18c) y **después** de este rediseño, y pon las cifras en el PR. Si Next no imprime First Load JS, usa el mismo método que en 18c (`.next/diagnostics/route-bundle-stats.json`) y explícalo.
- h1 accesible: texto real en `sr-only`, copia animada con `aria-hidden`.
- `prefers-reduced-motion` en todo.

La app (ads, generator, shopify, profile) se queda como está salvo lo compartido que la landing necesite (p. ej. `Button`). No rediseñes el dashboard autenticado en esta pasada.

Si el alcance aprieta, prioriza dejar **las 5 secciones** sólidas y visibles, con Amicro de verdad en cada una, antes que pulir detalles. Lo que no quepa, se documenta y puede ir en una 18e.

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

Commits pequeños (`feat(landing): …`). `git push` normal a `origin feat/ui-amicro` (sin force). Actualiza el cuerpo del PR #47 con `gh pr edit 47 --body …`: mapeo Amicro por sección, cifra de bundle antes/después, copy y decisiones (Watch demo, Pricing en el nav, esfera vs partículas, fuente), tsc/vitest/lint/build, pendientes. No mergees. No adjuntes capturas.

Al final resume: SHA de HEAD, URL del PR, mapeo Amicro por sección, First Load JS antes y después, verificación, y lo que quede pendiente.
