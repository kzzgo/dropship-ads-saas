# 18 — UI al estilo Amicro (landing + app)

Trabajas en `/workspace/saas-ui` (git worktree de `kzzgo/dropship-ads-saas`). La app está en `apps/web` (Next 16.4, React 19, Tailwind v4, shadcn style `radix-nova`, `components.json` con alias `@/components` y `registries: {}`).

Este worktree se crea desde `origin/main` en la rama `feat/ui-amicro`. Confirma la rama (`git fetch`; `git checkout feat/ui-amicro` si hace falta; si la rama no existiera, `git checkout -b feat/ui-amicro origin/main`). No uses `feat/landing-v4` ni el worktree `/workspace/saas-landing-v4` (PR #35, aparcado: no lo toques ni lo mergees). No toques los otros worktrees (`/workspace/saas-mvp`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`).

Partimos de la UI que hay **en main**, no del rediseño v4.

## Prohibido

- Force-push, `--delete-branch`, merge de este u otros PRs, capturas, vídeo, cloud agents.
- Imprimir tokens o secretos.
- Tocar `BRAND_NAME`, `apps/web/src/lib/brand.ts`, `apps/web/public/brand/`, `favicon.svg` o `pulse-mark-mono.svg`.
- Introducir un orbe en ningún sitio.
- Inventar cifras, clientes o métricas. Las stats de la landing (sección Señales y similares) deben seguir siendo hechos verificables o ir claramente marcadas como ejemplo ilustrativo (ya lo están: «Mock de UI — métricas de ejemplo»). No las «mejores» con números inventados.
- Cambiar precios (Starter 49 $/mes, Pro 499 $/mes, USD).
- Sustituir la tipografía o los tokens de Catchr por los de Amicro (no instales Outfit como fuente global, no copies su design system).
- Instalar `@amicro/utils` (chocaría con nuestro `src/lib/utils.ts`, que reexporta `cn` desde el paquete `cn`).
- Añadir dependencias ajenas al motion de Amicro (`@paper-design/shaders-react`, Polar, Supabase de Amicro, imágenes de Pinterest/Unsplash de sus demos).
- Inventar un componente Amicro que no exista. Si no hay equivalente real, se deja como está y se documenta en el PR.

## Qué es Amicro (investigación ya hecha; no la reabras salvo para leer fuentes)

- Repo MIT: https://github.com/Subhan-code/Amicro--Micro-transitions-
- Site: https://amicro.dev/ (mismo app en https://amicro.vercel.app/). Declaran React 18/19, Next (App y Pages), Tailwind v4 y el paquete `motion`. Ease `[0.16, 1, 0.3, 1]`, micro-transiciones 200–350 ms, respeto a `prefers-reduced-motion`.
- Amicro usa `motion` ^12.23 (`motion/react`). El `registry.json` oficial tiene **176** items. La mayoría de los JSON del registro declaran dependencia `framer-motion`; los más nuevos (`card-carousel`, `card-cover-flow`, charts dither, bloques AI, `morphing-shapes-studio`) declaran `motion` y a veces `lucide-react`. Nosotros ya tenemos `lucide-react` y `recharts` ^3.8. **Unifica a `motion`**: instala `motion` (no dejes `framer-motion` y `motion` a la vez). Tras cada add, cambia imports `from 'framer-motion'` a `from 'motion/react'` en los archivos copiados.
- El registro shadcn documentado es `"@amicro": "https://amicro.vercel.app/r/{name}.json"`. **Ojo: amicro.dev y amicro.vercel.app devuelven 429 (challenge de Vercel) a clientes no browser.** No dependas de esa URL en CI ni en el CLI. Fallback que sí funciona:

  ```bash
  npx shadcn@latest add https://raw.githubusercontent.com/Subhan-code/Amicro--Micro-transitions-/73a6d5c2b28b30ad6f6d98550bb6175cbf51132b/public/r/<nombre>.json
  ```

  También vale el path `registry/ui/<nombre>.json` del mismo repo. Añade igual el namespace en `apps/web/components.json` por si el CLI de shadcn ya confía en `@amicro` (PR shadcn-ui/ui#11273, julio 2026). Prueba `npx shadcn@latest add @amicro/<nombre>` y, si falla por 429 o red, usa el raw de GitHub.
- Los JSON instalan en `components/amicro/<nombre>.tsx` (target del registro). Déjalos ahí. Son client components; en Next App Router añade `"use client"` si el archivo copiado no lo trae y se usa en un Client Component.
- Compatibilidad con nuestro stack: OK (Next 16, React 19, Tailwind v4, shadcn 4, `components.json` style `radix-nova`, RSC). Cuidado al componer `MagneticButton` (es un `<motion.button>`, sin `asChild`) con nuestros `Button` + `Link`. Adapta el componente copiado para aceptar `className`, `asChild` o un `children` que ya sea nuestro `Button`, sin perder accesibilidad ni el estado `loading`.

### Qué hay en el registro shadcn (nombres reales; instala solo estos con `@amicro/` o el raw)

Entradas y hover: `fade-in`, `fade-up`, `fade-down`, `slide-left`, `slide-right`, `scale-in`, `zoom-in`, `card-hover`, `tilt-card`, `magnetic-button`, `glow-button`.

Texto: `text-reveal`, `word-reveal`, `blur-text`, `character-stagger`, `text-shimmer`, `text-shimmer-wave`, `typing`, `text-morph`, `text-blink`, `text-dots`, `spring-text-pop`.

Cursor / scroll: `spotlight`, `cursor-trail`, `mouse-follow`, `scroll-reveal`, `sticky-reveal`, `progress-indicator`, `page-transition`.

Carruseles 3D (sí están en el registro): `card-carousel`, `card-cover-flow`.

Loaders (hay ~120; no instales el catálogo entero). Los más útiles aquí: `pulse-dots`, `ios-spinner`, `skeleton`, `skeleton-loader`, `fluid-skeleton`, `shimmer-line`, `radar-sweep`, `morphing-shape`, `morph-loader`.

Charts dither en el registro (solo estos cuatro): `dither-donut-chart`, `dither-growth-chart`, `uptime-chart`, `activity-heatmap`.

Hooks / lib: `use-reduced-motion`, `use-stagger`, `use-scroll-progress`, `use-mouse-position`, `presets`. **No instales `utils`.**

Otros en el registro que no son prioridad: bloques AI (`ai-prompt-input`, etc.), `morphing-shapes-studio`, `glassmorphic-card`, el resto de loaders.

**No existen en el registro shadcn** (aunque el site o `src/data/textAnimations.ts` anuncien comandos `@amicro/shimmer-text`, `@amicro/typewriter-text`, `@amicro/dia-text-reveal`, etc.). No los instales por esos nombres: fallarán. Usa los nombres del registro de arriba.

### Qué existe en Amicro pero solo como fuente / CLI propio (MIT; úsalo si encaja)

Estos NO están en `public/r/*.json`. Se pueden copiar del repo o intentar `npx @subhanhq/amicro@latest add <nombre>` (si ese CLI también pega contra Vercel y falla, copia el TSX):

Card spreads (hover fans; el CLI documentado es `npx @subhanhq/amicro@latest add <id>`):

| id | fuente |
|---|---|
| `card-arc-5` | `src/components/cards/CardArc5.tsx` |
| `card-arc-7` | `src/components/cards/CardArc7.tsx` |
| `card-long-arc-5` | `src/components/cards/CardLongArc5.tsx` |
| `card-linear-spread` | `src/components/cards/CardLinearSpread.tsx` |
| `card-corner-fan` | `src/components/cards/CardCornerFan.tsx` |
| `card-stamp-arc` | `src/components/cards/CardStampArc.tsx` |
| `card-cascade-stagger` | `src/components/cards/CardCascadeStagger.tsx` |
| `card-scatter-spread` | `src/components/cards/CardScatterSpread.tsx` |
| `card-wheel-fan` | `src/components/cards/CardWheelFan.tsx` |
| `card-time-machine` | `src/components/cards/CardTimeMachine.tsx` |

Mono charts (Recharts, ya lo tenemos): `src/components/mono-charts/MonoRoundedAreaChart.tsx`, `MonoRoundedLineChart.tsx`, `MonoRoundedBarChart.tsx`, `MonoRoundedDonutChart.tsx`, `MonoRoundedSparklineChart.tsx`, `MonoRoundedKpiCardChart.tsx`, `MonoRoundedGaugeArc.tsx`, `MonoRoundedMeterChart.tsx`, y el resto de esa carpeta. Úsalos sobre **datos reales** de la app, nunca con el dataset de demo de Amicro si eso inventa métricas.

Botones extra: un solo componente `src/components/AnimatedButton.tsx` con `interactionType` (`magnetic`, `glare`, `morph`, `pulse`, `slide-arrow`, `text-reveal`, etc.). No son items sueltos del registro. Si lo copias, adáptalo a la marca (verde metálico solo en CTAs `variant="action"`) y a la API de nuestro `Button`.

Al copiar fuente de GitHub: quita imágenes de demo (Pinterest/Unsplash), relaja layouts rígidos (p. ej. `tilt-card` del registro trae `aspect-[4/3] max-w-[320px]` y un degradado neutral; `magnetic-button` trae `rounded-full` blanco/negro de stock). Adáptalos a nuestras clases y tokens. Añade respeto a `prefers-reduced-motion` si el original no lo trae (hook `use-reduced-motion`).

## Marca (innegociable)

Catchr en blanco y negro con glows. Dark por defecto (ya lo está). Verde metálico **solo** en botones de acción (`variant="action"` / `shadow-action`). No recortes los hovers actuales de `action` (translate, shine, press); envuélvelos o combínalos con el spring/magnético/press de Amicro, no los sustituyas por el look stock de Amicro. Micro-transiciones 200–350 ms, ease `[0.16, 1, 0.3, 1]`. Todo motion detrás de `prefers-reduced-motion` (texto estático, sin tilt/magnético, loaders estáticos o un indicador no animado).

El fondo de partículas de main (`particle-network.tsx`) se queda. El `SignalRadar` del hero se puede dejar o aligerar; no lo conviertas en orbe ni en un loader a pantalla completa. `PulseMark` se queda.

## Mapeo concreto (main → Amicro)

Prioridad 1 — landing y piezas compartidas. Prioridad 2 — dashboard y charts. Lo que no quepa se documenta como pendiente en el cuerpo del PR.

### Prioridad 1

| Qué hay en main | Equivalente Amicro | Qué hacer |
|---|---|---|
| CTAs `Button variant="action"` en hero, nav, pricing, final CTA, y el `Button` compartido (`src/components/ui/button.tsx`, ya tiene hover/press y `Loader2`) | `magnetic-button`, `glow-button`; opcionalmente física spring/press de `AnimatedButton` | Aplica hover magnético + spring + press táctil a los CTAs de acción (y, si queda limpio, al `variant="action"` compartido). Conserva `asChild`, `loading`, tamaños y el verde metálico. No rediseñes `default`/`outline`/`ghost` de formularios de la app salvo un press sutil reutilizable. Sustituye `Loader2` del estado `loading` del Button por `pulse-dots` o `ios-spinner` a tamaño pequeño. |
| `Reveal` (`components/marketing/fx/reveal.tsx`) en hero y sections | `scroll-reveal` y/o `fade-up` / `fade-in` | Reemplaza el reveal casero por el de Amicro, manteniendo: visible en SSR, sin flash, hero ya en viewport no se oculta, y off si `prefers-reduced-motion`. Si el de Amicro no cubre el `as` (p. ej. `<ol>`), extiende el wrapper, no rompas la semántica. |
| Titular del hero (`Display` en `hero.tsx`) y, si encaja con sutileza, H2 de secciones | `blur-text` o `word-reveal` / `character-stagger`; shimmer puntual con `text-shimmer` (p. ej. un acento, no todo el copy) | Anima la entrada del titular. No agrandes la tipografía (el clamp actual se queda). Reduced-motion = texto estático. No uses nombres que no estén en el registro (`shimmer-text`, etc.). |
| `TiltCard` + `use-tilt` en `WhyUs` (`sections.tsx`, `marketing/tilt-card.tsx`) | `tilt-card` | Sustituye el tilt de marketing por el de Amicro, adaptado a nuestras glass cards (sin el aspect/max-width/degradado de stock, tilt contenido, glare sutil). **No borres** `hooks/use-tilt.ts` todavía: también lo usa `components/profile/business-card.tsx`. Si migras la business card (prioridad 2, opcional), entonces actualiza o retira el hook y `tests/use-tilt.test.ts` para que vitest siga en verde. |
| `CursorSpotlight` en `(marketing)/layout.tsx` | `spotlight` | Reemplaza el spotlight casero por el de Amicro, sutil, blanco/negro, off en `pointer: coarse` y en reduced-motion. No lo conviertas en orbe ni trail agresivo. `cursor-trail` no hace falta salvo que quede muy discreto. |
| Cards de Benefits (3) y HowItWorks (4 pasos) | `card-hover` y/o `tilt-card`. Un spread solo si el componente acepta **nuestro** contenido y el número de ítems (3 o 4). No fuerces un `card-arc-5` con 3 ítems. | Añade interacción al estilo Amicro (hover/tilt/stagger). Mantén copy, layout y bordes de Catchr. Si usas un spread (`card-linear-spread`, `card-cascade-stagger`, …), quita las fotos de demo. |
| Sección Señales (4 tarjetas de anuncio de ejemplo) | `card-hover` / `tilt-card`; o `card-linear-spread` / `card-carousel` / `card-cover-flow` si puedes pasar las 4 cards reales | Interactividad 3D o hover, sin cambiar el aviso de «Mock de UI / métricas de ejemplo» ni los números de ejemplo ya existentes. |
| `Skeleton` de shadcn y `loading.tsx` de ads/collections/shopify; `AdCardSkeleton` | `skeleton` o `fluid-skeleton` / `shimmer-line` de Amicro (quedan en `components/amicro/`, no pises `components/ui/skeleton.tsx` si eso rompe usos) | Usa el loader/skeleton de Amicro en los estados de carga visibles (páginas `loading.tsx` y spinners de la UI). Conserva la estructura de layout (no dejes un spinner suelto donde hoy hay un grid de cards). |
| Spinners `Loader2` (generator `run-card`, `run-status-badge`, sonner si aplica) | `pulse-dots` o `ios-spinner` | Sustituye el spinner de Lucide en estados de progreso de la UI (no hace falta tocar cada icono decorativo). |

### Prioridad 2

| Qué hay en main | Equivalente Amicro | Qué hacer |
|---|---|---|
| `AdHistoryChart` (area Recharts de alcance UE por snapshot, datos reales) | Mono `MonoRoundedAreaChart` / `MonoRoundedLineChart` (fuente GitHub) o, si encaja el tipo de dato, `dither-growth-chart` | Reescribe el chart al estilo mono (preferido: encaja con la marca B/N) o dither, **alimentado con los snapshots reales**. Paleta mono/grises; nada de verde metálico en la serie. Conserva tabs 30D/TODO, empty state, tooltips y formatos. |
| `KpiCard` (detalle de ad, Shopify ventas/pedidos/AOV) | Opcional: estilo de `MonoRoundedKpiCardChart` / meter, sin inventar series | Si hay tiempo, dale el look mono a las cifras reales. No inventes un gráfico si solo hay un número. |
| `business-card.tsx` (tilt casero + skeleton) | `tilt-card`, skeleton Amicro | Opcional, si da tiempo. |
| Pricing / FAQ | `card-hover` o `tilt-card` en planes; FAQ no tiene equivalente de acordeón en Amicro | No inventes un acordeón Amicro. Un hover/tilt suave en las cards de precio está bien. |

### Sin equivalente claro (dejar; documentar)

- `ParticleNetwork` (Canvas 2D de la landing).
- Marquee CSS (`ws-marquee-track`).
- FAQ acordeón.
- Tablas (`top-products-table`), dialogs, filters, multi-select, sidebar, formulario del generator (el `ai-prompt-input` de Amicro no sustituye nuestro form).
- `SignalRadar` del hero (no lo sustituyas por un loader tipo `radar-sweep` a lo grande).
- Números animados tipo `animated-number`: está en un port Svelte, **no** en el registro React. No lo inventes.

## Pasos de implementación

1. `git fetch` y confirma que estás en `feat/ui-amicro` sobre `origin/main` en `/workspace/saas-ui`. Si `origin/main` avanzó y el merge es limpio, `git merge origin/main` (sin rebase ni force-push).
2. Si no hay `node_modules` en este worktree, `npm ci` **en `apps/web`**. No reutilices los de otros worktrees (pueden tener otro lockfile).
3. En `apps/web/components.json`, añade el registry:

   ```json
   "registries": {
     "@amicro": "https://amicro.vercel.app/r/{name}.json"
   }
   ```

4. Instala `motion` (versión 12) en `apps/web` y déjalo en `package.json` / lockfile. Luego instala **solo** los componentes del mapeo de prioridad 1 (y los de prioridad 2 que vayas a usar de verdad), con shadcn desde `apps/web`:

   ```bash
   npx shadcn@latest add @amicro/use-reduced-motion @amicro/magnetic-button @amicro/glow-button @amicro/tilt-card @amicro/scroll-reveal @amicro/fade-up @amicro/blur-text @amicro/word-reveal @amicro/character-stagger @amicro/text-shimmer @amicro/spotlight @amicro/card-hover @amicro/pulse-dots @amicro/ios-spinner @amicro/skeleton @amicro/fluid-skeleton
   ```

   Si el add namespaced falla, el mismo set por URL raw de GitHub (`public/r/<nombre>.json`). Para spreads / mono charts / `AnimatedButton`, copia fuente MIT o el CLI `@subhanhq/amicro`. Unifica imports a `motion/react`. No instales el catálogo completo de 120 loaders ni los bloques AI.
5. Integra según el mapeo, priorizando landing + Button/loaders/texto compartidos, después dashboard/charts. Commits pequeños y mensajes claros (`feat(ui): …`).
6. Respeta reduced-motion y el ease/duraciones en todo lo que añadas. Revisa que los tests existentes no se rompan (`tests/use-tilt.test.ts` sigue verde mientras el hook exista).
7. Verificación en `apps/web`, igual que CI (`.github/workflows/ci.yml`, job frontend):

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

8. `git push -u origin feat/ui-amicro` (push normal, sin force). Abre un PR contra `main` con `gh pr create`. Título sugerido: `feat(ui): micro-interacciones al estilo Amicro`. El cuerpo debe listar:
   - el mapeo aplicado (componente Amicro → archivo/zona de Catchr);
   - dependencias añadidas (`motion`, etc.) y cómo se instaló el registry (namespaced vs raw de GitHub, y por qué);
   - lo que se dejó fuera por no tener equivalente o por alcance, como pendiente;
   - resultado de tsc / vitest (N passed) / lint (conteos) / build;
   - cualquier problema de compatibilidad (429 del registry, `asChild`, framer-motion vs motion, etc.).

   PROHIBIDO: capturas, vídeo, merge, force-push.

Al final resume: URL del PR, SHA de HEAD, resultados de tsc/vitest/lint/build, componentes Amicro usados y dónde, pendientes, y problemas de compatibilidad.
