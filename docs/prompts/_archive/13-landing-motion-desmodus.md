# designer/13 — Landing: fondo continuo y motion estilo desmodus

Rama: `feat/landing-motion` desde `origin/main`. PR sin mergear; K2 Jr. lo revisa con capturas o vídeo.
Encargo de k (vía K2 Jr., 2026-11-05). Referencia principal: https://desmodus.co y sobre todo https://desmodus.co/intelligence (ritmo y estilo muy parecidos).

## Requisitos
1. **Sin divisiones visibles** entre secciones: ni bordes, ni cambios de fondo, ni separadores, ni `border-t`/`bg-*` por sección. Toda la landing va sobre un único fondo negro continuo (#000).
2. **Fondo animado global**: las partículas (`components/marketing/particle-network.tsx`) y los glows pasan a un canvas `position: fixed` detrás de todo el contenido (z-index negativo, `pointer-events: none`), visible en TODA la landing y no solo en el hero. Una sola instancia y un solo bucle rAF. Se pausa con `document.hidden` y cuando la pestaña no está visible.
3. **Motion con aire tech, estilo Apple**, todo fino y fluido, sin nada estridente:
   - reveals al hacer scroll (IntersectionObserver);
   - titulares que aparecen con máscara (clip-path o line-mask) o con blur→nitidez;
   - parallax suave en capas, con un máximo de unos 40px;
   - al menos una sección sticky con transición guiada por el scroll (progreso 0→1 que mueve o cambia contenido, como en desmodus/intelligence);
   - elementos que reaccionan al cursor (glow que sigue al puntero en cards o CTA, y el `useTilt` existente), solo con `pointer: fine`.
   - Preferencia: CSS + IntersectionObserver + rAF propios, o `motion` (framer) si ya está en deps. No añadas GSAP ni dependencias pesadas sin justificarlo en el PR.
4. **El radar (Quiet Radar) se queda** tal cual, en el hero.

## Restricciones
- Estética: negro/blanco con glows. El verde metálico (#C8F54A→#8FCE00) solo en botones `action`. Nada de violeta, fucsia ni el lima viejo. El Pulse Mark sigue las reglas de glass.md §b.1.
- **Marca**: el producto se llama Catchr (rebrand en main, #33). Usa `BRAND_NAME` y el wordmark existentes, sin inventar logos ni renombrar nada.
- `prefers-reduced-motion`: sin parallax, sticky-scrub, blur ni partículas en movimiento; contenido visible al instante.
- Rendimiento: 60 fps. Anima solo `transform`/`opacity`/`filter`, con `will-change` puntual, sin layout thrash en scroll (listeners pasivos + rAF), y el canvas con DPR máximo de 2. Sin regresión de LCP ni CLS.
- Se conserva `?reveal=1`, que fuerza todo visible para capturas headless.
- Solo la landing (`/` sin sesión); la app no se toca.

## Checks
typecheck, lint (sin errores nuevos), tests, build y el grep de marca vacío. Capturas full-page en desktop (1440) y móvil (390) con `?reveal=1` y scroll lento en `/workspace/screenshots/feat-landing-motion/`, más un vídeo corto (unos 15 s de scroll) si se puede grabar en headless.
