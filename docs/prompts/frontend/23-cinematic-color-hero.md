# 23 — Dirección cinematográfica: sistema de color + Hero animado (etapas 1 y 2)

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`, PR #47 (https://github.com/kzzgo/dropship-ads-saas/pull/47), sobre el HEAD actual de esa rama. Si `origin/feat/ui-amicro` avanzó (p. ej. la sesión 22 de fotos sin marca, avatares y código muerto), `git pull --ff-only`. Es una sesión de continuación. No partas de main ni de `feat/landing-v4`. No deshagas el trabajo de 18e/18f/21/22 (footer legal, `/privacy` y `/terms` con `noindex`, enlaces del login, email placeholder fuera de las vistas, year fijo 2026, fotos sin marca, CREDITS.md, avatares con foto, código Amicro muerto ya borrado) salvo lo que exija esta nueva dirección en la **landing**.

**ESTA SESIÓN SON SOLO LAS ETAPAS 1 Y 2: sistema de color (cero gris) + Hero animado (Convergence).** No empieces Intelligence, Ad Library, Create & Test ni el encadenado de secciones. El brief completo se copia abajo como fuente de verdad (también para etapas posteriores), pero aquí paras cuando el Hero cinematográfico cuadre con el **frame 1** de la referencia. Las demás secciones pueden heredar el sistema de color (cero gris) para no dejar gris en la landing, pero **no las rediseñes ni las animes** todavía.

Nueva dirección de k: landing **cinematográfica y experimental**. **Sustituye** la fidelidad estricta a `catchr-landing-ref-v2`. La fuente de verdad visual es:

`/workspace/screenshots/k-refs/catchr-cinematic-4frames.png`

(4 frames: Hero, Intelligence, Ad Library, Create & Test). En esta sesión te importa sobre todo el **frame 1 (Hero)**, arriba a la izquierda.

Inspiración citada en el brief: desmodus.co (rayos que convergen, esferas apenas visibles, filamentos que se organizan). **No la copies.**

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). No mergees el PR ni `#35`. Sin force-push, sin vídeo, sin imprimir tokens. No toques `BRAND_NAME`, `apps/web/src/lib/brand.ts`, `apps/web/public/brand/`, `favicon.svg` ni `pulse-mark-mono.svg`. No edites `brand.ts`. No toques el año fijo del footer. No vuelven el FAQ ni el marquee. **Sin Three.js.**

`git fetch`. Confirma que estás en `feat/ui-amicro`. Si `origin/main` avanzó y el merge es limpio, `git merge origin/main`.

---

## Brief cinematográfico de k (COPIADO ÍNTEGRO, no resumir ni editar)

El bloque siguiente es el brief completo de k, tal cual está en `/workspace/screenshots/k-refs/catchr-cinematic-brief-2026-11-16.md`. Intégralo como requisitos. La única restricción de alcance es la de esta sesión: **etapas 1 y 2 (color + Hero)**; no implementes aún las etapas 4–8 ni rediseñes Intelligence / Ad Library / Create & Test.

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

### (1) Cero gris — sistema de color solo en la landing

En la landing únicamente: **#000000**, **#030303**, **#FFFFFF** y lima **#C8FF45**. Nada de gris en fondos, cards, paneles, degradados o superficies. El texto secundario es **blanco con opacidad**. Los bordes y líneas, **blancos casi invisibles** (blanco a baja opacidad). Define **tokens en el CSS de la landing** (p. ej. `landing.css` o el layout `(marketing)`), de modo que **no afecte a la app** (`/ads`, `/login`, settings, etc. conservan su paleta). Revisa utilidades compartidas: si una clase gris se usa también fuera de marketing, no la cambies en global; sobrescribe solo en el árbol de la landing.

### (2) Lenguaje visual

Las interfaces van **integradas en la composición**, sin tarjetas flotantes. Luz, filamentos, órbitas y espacio negativo. Evita cards SaaS, contenedores muy redondeados, degradados genéricos, neón morado/azul, glassmorphism, dashboards genéricos y objetos 3D aleatorios. En el Hero: el espacio negro es el entorno; la luz es la interfaz.

### (3) Motion: GSAP + ScrollTrigger + Lenis, solo en la landing

- Comprueba **la licencia actual de GSAP** (hoy es gratuita con la **licencia estándar de GSAP**, no es MIT) y la de **Lenis**. Copia en `THIRD_PARTY_NOTICES.md` el texto o el resumen fiel de cada licencia, la URL oficial y la versión instalada. No inventes un MIT para GSAP. Si algún plugin de pago (Club GSAP) no es necesario, no lo instales.
- Instala solo lo necesario (`gsap` con ScrollTrigger, y Lenis). Cárgalos **solo en la landing** (`dynamic import` o un client component de la ruta / layout de marketing) para que **la app no los cargue**.
- **Mide el bundle** de `/` y de `/ads` contra `origin/main` con el mismo método de siempre: `.next/diagnostics/route-bundle-stats.json` (uncompressed y gzip). Para main, usa un worktree temporal **fuera** de `/workspace/saas-ui` y **fuera** de los worktrees prohibidos (p. ej. `/tmp/saas-main-bundle`). Pon la tabla antes / después / vs main en el cuerpo del PR.

### (4) Hero Convergence

- Filamentos muy finos y blancos que entran desde distintas direcciones y convergen en una esfera abstracta con **punto lima** en el foco, en **2D (canvas o SVG)**, **SIN Three.js**.
- Timeline **ligada al scroll** (GSAP ScrollTrigger), con el **copy del brief tal cual**: titular «Know what works. / Make it win.», apoyo «Discover winning ads, track stores and test creatives.», CTA lima «Start for free →», outlined «Watch demo ▷», «Scroll to explore». Nav: CATCHR · Product · Ad Library · Intelligence · Pricing · «Get started →» outlined.
- Timings del brief (entrada 1200–1600 ms, titular 900 ms, copy 500 ms, CTA 400 ms; esfera ambiente continua y extremadamente lenta; reacción sutil al cursor). Reveal del titular por máscara vertical, línea a línea. La nav aparece en fade.
- **`prefers-reduced-motion`:** estado final estático, **sin scroll-jacking**. El scroll sigue siendo usable; las secuencias pinned, si las hay, deben apagarse o reducirse a un corte estático equivalente al final de la timeline.

### (5) Copy y fotos que se quedan

Los avatares con foto, **«thousands of winning ads»** y **«Start for free»** se quedan como en la referencia cinematográfica (y el brief) hasta que k diga otra cosa. No los “corrijas”. Las fotos de la landing siguen siendo reales, blanco y negro, **sin marcas** (el trabajo de la sesión 22, si ya está, se conserva; no reintroduzcas zapatillas o totes con logo).

### (6) Validación visual (capturas internas)

Levanta la app (`next build` + `start`, o `dev`, con el env dummy de CI). Reutiliza Playwright de `/tmp/pw` si sigue ahí; instálalo con Chromium si hace falta. **No añadas Playwright como dependencia permanente** y **nunca subas capturas al repo**.

Captura con Playwright a **1440×900** en **varios puntos del scroll del Hero** y compáralas con el **frame 1** de `/workspace/screenshots/k-refs/catchr-cinematic-4frames.png` (el recuadro superior izquierdo; recórtalo si hace falta). Puedes leer las imágenes. Itera hasta que el Hero, a simple vista, se acerque a ese frame (composición, tipografía, esfera/filamentos, lima en el foco, CTAs, nav). Sé razonable: unas cuantas iteraciones bastan.

Las capturas son **solo internas**: `/workspace/screenshots/internal/cinematic/` (fuera del repo). Nunca en el git, no las mandes a nadie, no las adjuntés al PR. Deja la última claramente identificable, p. ej. `hero-1440-final.png`. Al terminar, apaga el servidor de next.

### (7) Verificación y entrega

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

Commits pequeños. `git push` normal a `origin feat/ui-amicro` (sin force). Actualiza el cuerpo del PR #47 con `gh pr edit` (etapas 1–2, sistema de color, Hero Convergence, licencias GSAP/Lenis, tabla de bundle de `/` y `/ads`, lo que aún difiere del frame 1, verificación; **sin incrustar capturas ni rutas internas**). No mergees. No empieces Intelligence.

Al final resume: SHA de HEAD, archivos tocados, dependencias nuevas con su licencia, tabla de bundle, lo que difiere del frame 1, y la ruta de la última captura interna (solo en tu resumen final, no en el PR).
