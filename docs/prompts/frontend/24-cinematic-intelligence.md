# 24 — Dirección cinematográfica: pulido del Hero + Intelligence Signal (etapa 4)

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`, PR #47 (https://github.com/kzzgo/dropship-ads-saas/pull/47), sobre el HEAD actual de esa rama (esperado: `a922728c6d523c418a9483ae939a12cc3a0c0a02`, o el que esté en `origin/feat/ui-amicro`; si avanzó, `git pull --ff-only`). Es una sesión de continuación. No partas de main ni de `feat/landing-v4`. No deshagas el trabajo de 18e/18f/21/22/23 (footer legal, `/privacy` y `/terms` con `noindex`, fotos sin marca, CREDITS.md, avatares con foto, sistema de color cero gris, GSAP + ScrollTrigger + Lenis solo en la landing, Hero Convergence 2D) salvo lo que exijan el pulido del Hero y esta etapa de Intelligence.

**ESTA SESIÓN ES EL PULIDO DEL HERO + INTELLIGENCE SIGNAL.** No empieces Ad Library, Create & Test ni el encadenado completo de las etapas 5–8. El brief completo se copia abajo como fuente de verdad, pero aquí paras cuando el Hero se acerque al **frame 1** y Intelligence al **frame 2**. Ad Library y Create & Test pueden seguir heredando el sistema de color (cero gris); **no las rediseñes ni las animes**.

Fuente de verdad visual:

`/workspace/screenshots/k-refs/catchr-cinematic-4frames.png`

(4 frames: 1 Hero arriba izquierda, 2 Intelligence arriba derecha, 3 Ad Library abajo izquierda, 4 Create & Test abajo derecha). Recorta los frames 1 y 2 para comparar. Inspiración del brief: desmodus.co; **no la copies.**

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). No mergees el PR ni `#35`. Sin force-push, sin vídeo, sin imprimir tokens. No toques `BRAND_NAME`, `apps/web/src/lib/brand.ts`, `apps/web/public/brand/`, `favicon.svg` ni `pulse-mark-mono.svg`. No edites `brand.ts`. No toques el año fijo del footer. **Sin Three.js.** Los avatares siguen siendo foto; **«thousands of winning ads»** y **«Start for free»** se quedan. No reintroduzcas marcas en las fotos ni el bundle de GSAP/Lenis en la app.

`git fetch`. Confirma que estás en `feat/ui-amicro`. Si `origin/main` avanzó y el merge es limpio, `git merge origin/main`.

---

## Brief cinematográfico de k (COPIADO ÍNTEGRO, no resumir ni editar)

El bloque siguiente es el brief completo de k, tal cual está en `/workspace/screenshots/k-refs/catchr-cinematic-brief-2026-11-16.md`. Intégralo como requisitos. Alcance de esta sesión: pulido del Hero (etapa 3 de validación) + Intelligence (etapa 4).

<<<BEGIN CINEMATIC BRIEF>>>
# CATCHR — NEW CREATIVE DIRECTION & MOTION SYSTEM (k, 16 nov 2026, 15:38)

PRIMARY REFERENCE: /workspace/screenshots/k-refs/catchr-cinematic-4frames.png (4 frames: Hero, Intelligence, Ad Library, Create & Test).
Replaces the previous direction (catchr-landing-ref-v2 / strict mode). Inspiration: desmodus.co (converging light rays, barely visible spheres, filaments organizing progressively). Do not copy it.

## Copy from the 4 frames
- HERO: "Know what works. / Make it win." · "Discover winning ads, track stores and test creatives." · CTA lime "Start for free →" + outlined "Watch demo ▷" · "Scroll to explore". Nav: CATCHR · Product · Ad Library · Intelligence · Pricing · outlined "Get started →".
- INTELLIGENCE: "See the / signal." · "Track your market with real-time intelligence." · "Explore intelligence →". Integrated UI (no cards): "Last 30 days" dropdown, Total Revenue $482,930 ↑ +12.4% with lime line chart and dots, Top Competitors (3 rows with B&W photo avatars, revenue, lime %), CTR 3.8% / CPC $1.24 / ROAS 4.6x with deltas. A luminous line from the top-left sweeps into the chart.
- AD LIBRARY: "Find the / creative that / moves the / market." · "Browse thousands of winning ads — static and video." · "Explore ad library →". Filters (All formats, All industries, Top performers) + search; 4 tall B&W photos (hoodie/coat model looking up with lime "Top performer" tag, white sneaker, full-body model with play button, black tote bag) with CTR/CPC/ROAS below each.
- CREATE & TEST: "Turn a signal / into a winner." · "Generate variations, test concepts and find what performs best." · "Start testing →". 3 small variant thumbnails on the left connected by curved light lines to a large winning creative with a thin lime border and "● Winner" tag; metrics on the right CTR 4.8% ↑+12.4%, ROAS 6.1x ↑+14.7%, Spend $12.4k; a timeline of 4 dots below with the last one lime.

## 01 Absolute color rules — NO GREY
Only #000000, #030303, #FFFFFF, #C8FF45. No grey backgrounds/cards/panels/gradients/surfaces. Secondary text = white with opacity. Borders = very subtle low-opacity white lines. Black cinematic environment.

## 02 Visual language
Luminous filaments, thin white light trails, orbital geometry, dark spherical structures, light converging to focal points, minimal scientific visualizations, large editorial type, negative space, cinematic transitions. Avoid: SaaS cards, big rounded containers, generic gradients, purple/blue neon, glassmorphism, generic dashboards, random 3D objects. Product interfaces integrated into the composition, not floating cards.

## 03 Motion is the core (GSAP + ScrollTrigger primary; Lenis smooth scroll; SVG/CSS for light effects)
Animations connected by one visual narrative, not independent.
- HERO — CONVERGENCE: full-screen. Very thin white filaments enter from different directions and slowly converge on one focal point, forming an abstract sphere; subtle lime light appears at the convergence point. Headline via vertical mask, line by line. Nav fades in. Timings: initial 1200–1600ms, headline 900ms, copy 500ms, CTA 400ms, ambient sphere continuous and extremely slow. Sphere reacts subtly to the cursor.
- INTELLIGENCE — SIGNAL: connected transition from hero; on scroll the filaments reorganize into data-like connections; UI reveals progressively; revenue graph draws left→right; numbers count up; competitors appear sequentially. Scroll-driven, 0.8–1.4s.
- AD LIBRARY — DISCOVERY: new rhythm; images reveal through clipping masks; horizontal movement + subtle scale; curated archive feel; hover reveals metrics with a subtle response. 0.6–1s.
- CREATE & TEST — RESOLUTION: variations converge toward the winner via animated connecting lines; winner becomes focal point; metrics reveal sequentially; restrained lime highlight on the winning state. Morphing / staggered 1–1.5s.

## 04 Scroll experience
Scroll-linked timelines, not generic fade-ins: masked text reveals, directional light movement, connected transitions between sections, controlled parallax, progressive line drawing, image clipping transitions, occasional pinned sequences. Smooth and deliberate; avoid excessive scroll hijacking.

## 05 Technical
Existing framework/architecture. GSAP/ScrollTrigger for complex sequences. CSS/SVG/canvas for light effects. Optimize; prefers-reduced-motion; fallbacks; good mobile performance.
NOTE (k's earlier explicit decision): the sphere is ANIMATED 2D (canvas/SVG), NOT Three.js/3D, unless k says otherwise.

## 06 Workflow
1 black-only design system → 2 Hero → 3 Hero animations validated → 4 Intelligence → 5 Ad Library → 6 Create & Test → 7 connect sections with scroll animations → 8 validate desktop + mobile. Internal screenshots after each stage compared with the reference (never send screenshots to k).

FINAL PRINCIPLE: not a conventional SaaS site; entering an advanced visual intelligence system. Black is the environment. Light is the interface. Motion tells the story.
<<<END CINEMATIC BRIEF>>>

---

## Instrucciones de esta sesión (además del brief)

### (a) Pulido del Hero frente al frame 1

Se comparó `/workspace/screenshots/internal/cinematic/hero-1440-final.png` (HEAD `a922728`) con el frame 1. Corrige exactamente esto, en `filament-sphere.tsx` / `hero.tsx` / `hero-motion.tsx` (u otros del Hero), **sin rehacer la arquitectura** (sigue siendo canvas o SVG 2D, timeline de scroll, sin Three.js, sin scroll-jacking):

- La esfera actual es **demasiado densa y brillante**. La de la referencia es **mucho más abierta**, con **pocos arcos largos, finos y curvos**, y una parte de la esfera **solo insinuada** (sobre todo **abajo a la izquierda**), con **poca luz**.
- El **foco lima** va algo **descentrado hacia la izquierda y arriba**, y el **destello horizontal es corto**.
- La esfera se **separa del titular sin solaparlo**.
- Hay **menos glow general** y el **suelo apenas se ve**.

Conserva el copy del brief («Know what works. / Make it win.», etc.), la nav, los CTAs, Lenis, la máscara del titular y `prefers-reduced-motion` (estado final estático).

### (b) Intelligence «See the signal.» (frame 2)

Implementa `apps/web/src/components/marketing/intelligence.tsx` (y lo que cuelgue: `viz.tsx`, `section.tsx`, `page.tsx` si hace falta) según el **frame 2** y el copy del brief, **tal cual**:

- Titular «See the / signal.», apoyo «Track your market with real-time intelligence.», enlace lima «Explore intelligence →».
- La interfaz va **integrada en la composición**, **sin tarjeta flotante ni marco**.
- Un solo dropdown **«Last 30 days»**.
- **Total Revenue** `$482,930` ↑ `+12.4%` con la **gráfica lima que se DIBUJA ligada al scroll** (`stroke-dashoffset`, izquierda → derecha) y un **punto final con un leve glow**, más los puntos de la línea como en la referencia.
- Los números **CUENTAN al entrar en viewport**: Revenue, CTR `3.8%` / CPC `$1.24` / ROAS `4.6x` con sus deltas (`↑ +0.2%`, `↓ -3.7%`, `↑ +11.9%` según el frame 2 / el brief).
- **Top Competitors** con **3 filas** y **avatares con foto** (los de `public/landing/`, B/N, sin cambiar nombres ni cifras: Nova Studio, Zenith Co, Aurum).
- Nota **«Illustrative data»** bajo el mockup, en **blanco con opacidad** (no una insignia dentro de la UI).
- **Sin grises:** solo `#000000`, `#030303`, blanco con opacidad y lima `#C8FF45`. Tokens de la landing; no toques la paleta de la app.
- **Conexión con el Hero** si el brief lo describe: una línea luminosa que entra desde arriba a la izquierda y barre hacia la gráfica; en el scroll, los filamentos se reorganizan en conexiones tipo dato; la UI se revela en progresión; los competidores aparecen en secuencia. Scroll-driven, 0,8–1,4 s. No inventes una tarjeta ni un orbe 3D.

Amicro solo donde no rompa la fidelidad al frame 2. Fidelidad > creatividad.

### (c) Motion

Usa **GSAP y ScrollTrigger**, que ya se cargan **solo en la landing** (no los importes en rutas de la app; no añadas plugins de Club GSAP). **`prefers-reduced-motion`:** estado final estático, **sin conteo ni dibujo** de la gráfica, y sin scroll-jacking (el scroll sigue siendo usable).

### (d) Validación visual (capturas internas)

Levanta la app (`next build` + `start`, o `dev`, con el env dummy de CI; si el start exige `LOG_HASH_SALT` para no devolver 500, usa un valor dummy solo en el entorno del proceso, sin subirlo al repo). Reutiliza Playwright de `/tmp/pw` si sigue ahí. **No añadas Playwright como dependencia permanente** y **nunca subas capturas al repo**.

Captura con Playwright a **1440×900** en **varios puntos del scroll** (Hero en reposo / mid-scroll, e Intelligence al entrar / al completar el dibujo). Compara con los **frames 1 y 2** de la referencia (recortados). Puedes leer las imágenes. Itera hasta que, a simple vista, Hero e Intelligence se acerquen a esos frames.

Las capturas son **solo internas**: `/workspace/screenshots/internal/cinematic/` (fuera del repo; puedes usar un subdirectorio `intel/` si ayuda a no pisar las del 23, pero deja nombres claros `hero-1440-final.png` e `intelligence-1440-final.png`, o equivalentes inequívocos). Nunca en el git, no las mandes a nadie, no las adjuntés al PR. Al terminar, apaga el servidor de next.

### (e) Verificación y entrega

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

Commits pequeños. `git push` normal a `origin feat/ui-amicro` (sin force). Actualiza el cuerpo del PR #47 con `gh pr edit` (pulido del Hero, Intelligence Signal, lo que aún difiere de los frames 1 y 2, verificación; **sin incrustar capturas ni rutas internas**). No mergees. **No empieces Ad Library.**

Al final resume: SHA de HEAD, archivos tocados, lo que aún difiere de los frames 1 y 2, la ruta de las capturas finales internas (solo en tu resumen final, no en el PR), y el resultado de tsc/vitest/lint/build.
