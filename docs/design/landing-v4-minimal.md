# Landing v4 — Minimal Catchr

> 05/11/2026 · Spec corta para reemplazar la landing del PR #32.  
> **Addendum urgente (misma fecha):** §2b *ribbons + orb* **sustituye** §2 (campo de ondas global).  
> Marca: **Catchr** · tagline **«Pilla los ganadores antes que nadie.»** · tokens `docs/specs/design/tokens.v4.css` · fondo `#000` · foreground `#F5F5F5` · verde metálico solo en `Button variant="action"`.  
> Entrega CTO (fuera de repo): `/workspace/design-deliveries/ribbons-orb/` · preview `landing-v4-bg-preview.html`.  
> **Sin captura visual** de desmodus.co en esta entrega (ver §2b · Observación). Claude Code: no tocar `saas-mvp` hasta que el CTO encole.

---

## 1) Dirección y secciones (máx. 4)

**Idea:** página casi vacía. Tipografía grande, mucho aire, cero cards de cristal, cero marquee, cero FAQ. El **hero** lleva la pieza visual (ribbons → orb); el resto de la página es tipografía sobre `#000` plano (partículas globales opcionales y muy tenues).

### Secciones

| # | ID | Qué es | Copy orientativo (ES) |
|---|----|--------|------------------------|
| 1 | `#hero` | Hero a viewport | Nav: logo Catchr + «Entrar» + CTA «Empezar». **Desktop:** copy a la **izquierda**; ribbons+orb a la **derecha** (o detrás del texto solo si no degrada legibilidad). **Móvil:** copy arriba, pieza visual debajo (~40–48 vh) o muy atenuada detrás. Titular: **Catchr**. Sub: **Pilla los ganadores antes que nadie.** Botones: `Empezar gratis` (`variant="action"`) · `Ver ads` (ghost). Mono 13 px: `Spy de ads · Shopify · Creatives con IA`. Sin Quiet Radar. |
| 2 | `#producto` | Tres pilares texto plano | Label mono: `Qué hace`. **Detecta** / **Decide** / **Actúa** (mismo copy que antes). Sin bordes ni cards. |
| 3 | `#precios` | Pricing mínimo | **Starter** / **Pro** + CTA Pro `action` · link «Enterprise →». |
| 4 | `#cta` | Cierre + footer | **Listo cuando tú lo estés.** Botón action + Entrar. Footer: Catchr · Soporte · Legal. |

**Por qué estas 4:** promesa → producto → precio → acción.

### Tipografía (Geist Sans / Mono)

| Rol | Size | Weight | Tracking | LH | Max-width |
|-----|------|--------|----------|----|-----------|
| H1 hero | `clamp(3.5rem, 12vw, 7.5rem)` | 500–600 | `-0.04em` | 0.95 | 12 ch |
| Sub hero | `clamp(1.125rem, 2.2vw, 1.5rem)` | 400 | `-0.01em` | 1.35 | 28 rem |
| Label mono | `0.75rem` | 500 | `0.14em` | 1 | uppercase |
| H2 | `clamp(1.75rem, 4vw, 2.75rem)` | 500 | `-0.03em` | 1.1 | 18 rem |
| Cuerpo | `1–1.125rem` | 400 | 0 | 1.5 | 36 rem |
| Precio | `clamp(2rem, 5vw, 3rem)` | 500 tabular | `-0.02em` | 1 | — |

Espaciado: hero `min-h-[100svh]`; secciones `padding-block: clamp(6rem, 14vh, 10rem)`; copy hero desktop `width: min(44%, 42rem)` alineado a gutter (eco desmodus `.lhero__copy`). Contenido inferior `max-w-5xl mx-auto px-6`.

### Eliminar respecto a v3 / #32

- Marquee, WhatItDoes, Benefits, HowItWorks, WhyUs, Signals, Faq.
- Cards glass, tilt/glare, bordes metal en marketing.
- Quiet Radar grande (barrido + blips + chip).
- Divisores, glows de **color** (verde/violeta), grid de señales mock.
- Copy largo / comparativas TrendTrack.
- ~~Campo de ondas fixed a toda la página (§2)~~ → **supersedido por §2b** (pieza localizada al hero).

---

## 2) Fondo — campo de ondas + partículas · ⚠️ SUPERSEDIDO

> **Estado:** supersedido el 05/11/2026 por **§2b ribbons + orb**.  
> No implementar el campo de ondas global. Se conserva abajo solo como histórico / contraste de decisión.

### Comportamiento (histórico)

- Canvas `position: fixed; inset: 0` con líneas horizontales ondulantentes + partículas en **toda** la página.
- Cursor / scroll afectaban el campo completo.
- Técnica Canvas 2D ~3–5 KB gzip (estimación).

### Referencias históricas (ondas)

1. https://reactframe.com/components/wave-lines  
2. https://www.framer.com/marketplace/components/wavy-grid/  
3. https://codepen.io/VoXelo/pen/EaxxzxO  

### Por qué se abandona

k / CTO: el full-bleed de ondas se siente genérico; se pide algo **más ficticio / futurista**, localizado, al estilo de la home de [desmodus.co](https://desmodus.co) (ribbons → apertura/orb), sin copiar su stack.

---

## §2b) Ribbons + orb (sustituye §2)

### Observación vs propuesta

#### Observado en https://desmodus.co (05/11/2026) — no inventado

Fuentes: WebFetch del HTML + CSS embebido / rutas públicas; `curl` a assets. **No hay captura de pantalla ni lectura de píxeles de canvas en esta entrega.** El OG `https://desmodus.co/images/og-desmodus.jpg` responde **HTTP 200** (`image/jpeg`, ~51 KB) vía `curl`; WebFetch de esa URL devolvió error 500 y **no se inspeccionó la imagen**. Por tanto: **sin captura visual usable**.

| Hecho observado | Evidencia |
|-----------------|-----------|
| Hero monocromo sobre `#000`; copy a la izquierda (~44 % / 42 rem), canvas a `position:absolute; inset:0` dentro del hero (`100svh`) | CSS `.lhero`, `.lhero__copy`, `.lhero__canvas` |
| Texto accesible del hero: *«Dark ribbons of light arrive from several directions and converge into one circular aperture…»* | HTML `.lhero__sr` |
| Otras secciones describen esfera oscura solo por luz en el borde; filamentos que al cruzarse levantan un anillo; órbitas alrededor de un anillo cerrado | SR / copy de secciones How we work |
| Glow / spikes / core en blanco (`#fff` + alphas); `mix-blend-mode: plus-lighter`; loops CSS ~14 s; estados idle / reduced-motion | CSS `.fcf__*`, `.harc__*` |
| Stack Nuxt (`/_nuxt/*.js`, CSS por sección); iconos `/icon-white-32.png` etc. | HTML público |
| `prefers-reduced-motion: reduce` acorta transitions / corta animaciones del seam | CSS `.lhero` / `.fcf` |

**No observado (no afirmar):** número exacto de ribbons del hero canvas, si es WebGL/Canvas/video, FPS real, curvaturas en coordenadas, ni el aspecto del OG.

#### Propuesta Catchr (diseño propio, inspirado — no clon)

Pieza **localizada al `#hero`**, no fondo fixed de toda la página:

1. Varias **ribbons** blancas semitransparentes (bandas suaves, no líneas hairline de §2) llegan desde fuera del frame y **convergen** en un **nodo / orb**.
2. Orb: disco oscuro + **glow frío blanco** (sin verde) + **crosshair** fino (H/V) y ticks opcionales en el anillo.
3. Respiración lenta del glow / leve pulsación del radio del orb.
4. Cursor: atracción suave de las ribbons cercanas / ligero offset del nodo.
5. Scroll: mientras el hero está en viewport, fase lenta; al salir → pausa (IO).
6. Partículas globales opcionales (muy pocas, opacity baja) fuera del hero; el protagonismo es solo hero.

Layout desktop (recomendado): **texto izq. / visual der.**  
Fallback: visual detrás del texto con máscara radial / menor opacity bajo el copy para no matar contraste.

### Composición y geometría

```
Hero stage (desktop):
  stage           = absolute | inset 0 del #hero (no fixed al document)
  z-index         = 0 bajo el copy (copy z-index ≥ 1)
  visualAnchor    = (72% width, 48% height)   # derecha-centro
  visualSize      = min(52vw, 640px)           # diámetro de influencia
  occupancy       = ~35–45% del área del hero (presencia, no full-bleed)

Ribbons:
  count           = 7 desktop / 4 móvil
  pointsPerRibbon = 48 / 32
  widthStart      = 18–36 px (lejos del nodo)
  widthEnd        = 2–5 px (cerca del nodo)
  curvature       = cubic bezier / quadratic; offset lateral ±40–120 px con seno lento
  opacityStroke   = 0.10–0.22 en el cuerpo; fade a 0 en el origen (off-canvas)
  fill/grad       = linear/radial blanco: alpha 0.18 → 0.04 a lo largo de la cinta
                   (stroke + soft fill; no color)
  flow            = fase 0→1 hacia el nodo; “viaje” de brillo 0.08 alpha a lo largo, 6–9 s loop
  converge        = extremos distales anclados fuera; extremos proximales al radio del orb ± jitter 4 px

Orb / nodo:
  coreR           = 14–18 px
  coreFill        = radial #fff 0% → #fff0 100% (alpha pico ~0.85 en centro)
  glowR           = 90–140 px
  glow            = radial blanco frío rgba(245,245,255,0.20) → transparent
                    (ligero bias azul ≤ 5% en B; **nunca verde**)
  ringR           = 52–64 px; stroke 1 px rgba(245,245,245,0.22)
  crosshair       = H+V a través del centro, largo ~glowR*1.6, alpha 0.14–0.20
  ticks           = 8 ticks cortos en el ring (long 4–6 px), alpha 0.18
  breath          = scale glow 1.00→1.06, 5.5 s ease-in-out; core 1.00→1.04

Cursor:
  radius          = 180 px (desde nodo o desde pointer)
  strength        = ribbons se curvan ≤ 24 px hacia el pointer
  nodeParallax    = ±8 px
  lerp            = 0.07 / frame

Scroll:
  phasePerPx      = 0.0008 (solo mientras hero intersecta)
  no reposition del canvas al document

Partículas globales (opcional):
  count           = 20 desktop / 10 móvil
  opacity         = 0.06–0.12
  sin links; no compiten con ribbons
```

### Técnica (MVP)

| Opción | Peso **estimado** gzip (no medido) | Veredicto |
|--------|-------------------------------------|-----------|
| **Canvas 2D** (recomendado) | **~4–7 KB** JS propio | Bezier ribbons + gradients + orb; 0 deps; fácil máscara bajo copy. |
| WebGL nativo (1–2 draws) | **~6–10 KB** JS+GLSL est. | Solo si Canvas no sostiene 60 fps objetivo en móvil mid. |
| three.js | ~150 KB+ | **Prohibido** MVP. |

**60 fps = objetivo de presupuesto, no garantía.** Pausar con `visibilitychange` + `IntersectionObserver` en el hero. `dprMax` 1.5 móvil / 1.75 desktop. Reduced-motion → **un frame estático** (ribbons en pose final convergente, glow fijo, sin rAF).

### Pseudocódigo mínimo (Canvas 2D)

```js
// ribbons[i] = { p0 offscreen, p1 control, p2 control, p3 = node + jitter }
function drawRibbon(r, t) {
  const path = cubic(r.p0, r.p1(t), r.p2(t), node);
  const grad = ctx.createLinearGradient(...); // white alphas
  ctx.lineWidth = mix(r.w0, r.w1, u);
  ctx.strokeStyle = grad; ctx.stroke(path);
}
function drawOrb() {
  // glow radial, ring, crosshair H/V, ticks, core
}
// pointer → bend controls; breath = sin(t / 5.5); pause if !heroVisible || reducedMotion
```

### Referencias de apoyo (propuesta; no son desmodus)

1. **desmodus.co** — home real (observación § arriba). Tomar: ribbons→apertura, monocromo, copy izq., visual localizado, reduced-motion. No tomar: copy/branding, Nuxt internals, beams de otras secciones tal cual.  
2. **[Framer — Wave Ribbon Orb](https://www.framer.com/marketplace/components/wave-ribbon-orb/)** — idea de cintas hacia un núcleo luminoso + pause off-screen. No tomar: producto de pago, colores top/bottom arbitrarios, look 3D denso.  
3. Eco interno Catchr: `glass.md` Quiet Radar (crosshair / anillos) → **simplificar** a ring+crosshair estático-respirante en el orb; sin barrido cónico ni blips.

---

## 3) Qué se mantiene / radar

| Mantener | Cómo |
|----------|------|
| Marca Catchr | `BRAND_NAME`, wordmark / Pulse Mark mono `#F5F5F5`, **sin verde** en logo (`logo-catchr.md`). |
| Tagline | «Pilla los ganadores antes que nadie.» |
| Verde metálico | Solo `Button variant="action"` (CTA Empezar / Pro). |
| Tokens | `#000` / `#0A0A0A` / `#F5F5F5` / action `#C8F54A→#8FCE00`. Geist `next/font`. |

**Radar:** Quiet Radar 520 px **no**. El **orb + crosshair + ticks** de §2b ocupa el rol de “instrumento”. Pulse Mark 28–36 px en nav (y opcional sobre el H1). Anillos Quiet Radar sueltos: **no** (evitar doble diana).

---

## 4) A11y, perf, aceptación

### Reduced-motion / perf

- `prefers-reduced-motion: reduce` → 1 frame estático, sin rAF.
- Pause: `document.hidden` || hero no intersecting.
- DPR cap; móvil: 4 ribbons, menos puntos, sin partículas o 10 max.
- Canvas 2D first; WebGL nativo solo si hace falta; **sin three.js**.
- Contraste: texto `#F5F5F5` sobre `#000`; si el orb queda detrás del copy, bajar opacity del visual bajo el bloque de texto o usar layout lado-a-lado.

### Criterios de aceptación (actualizados)

1. ≤ 4 secciones; eliminados Marquee/Benefits/Faq/etc.
2. **Pieza ribbons+orb localizada al `#hero`** (absolute al hero, **no** fondo fixed a todo el document). Resto de página `#000` (+ partículas opcionales sutiles).
3. Ribbons blancas semitransparentes convergen en orb con glow frío + crosshair/ticks; **cero verde** en la pieza.
4. Reacción leve a cursor; scroll solo modula fase mientras el hero es visible. **Objetivo** 60 fps (no garantía).
5. `prefers-reduced-motion: reduce` → estático, sin rAF.
6. Logo/mark monocromo; verde solo `variant="action"`.
7. Sin Quiet Radar animado.
8. Contraste texto OK; CTA action fg `#09090B`.
9. JS de la pieza **estimado** ≪ 150 KB; target práctico &lt; ~10 KB gzip propio (estimación, no medido en esta entrega).

### Checklist Claude Code

- [ ] Rama que indique el CTO; no editar docs desde apps.
- [ ] `BRAND_NAME` / tagline Catchr vigentes.
- [ ] `page.tsx` → Hero, Producto, Precios, CTA+Footer.
- [ ] Hero layout: copy izq. / visual der. (desktop); stack en móvil.
- [ ] Implementar `RibbonsOrb` (Canvas 2D) **absolute al hero** — **no** WaveField fixed global.
- [ ] Quitar Quiet Radar; Pulse Mark nav; orb = instrumento.
- [ ] CTA = `action`; secundarios ghost.
- [ ] Tipografía §1; sin `.glass` marketing.
- [ ] reduced-motion, visibility, IO, resize.
- [ ] Probar que el copy no queda ilegible sobre el glow.
- [ ] Sin three.js; sin verde en ribbons/orb.

---

## Archivos

| Ruta | Rol |
|------|-----|
| `/workspace/design-deliveries/ribbons-orb/landing-v4-minimal.md` | Spec completa actualizada (esta) |
| `/workspace/design-deliveries/ribbons-orb/landing-v4-bg-preview.html` | Prototipo autónomo ribbons+orb |
| `docs/design/landing-v4-minimal.md` (saas-docs) | Versión en repo — **la incorpora el CTO** desde esta entrega |
| `docs/specs/design/tokens.v4.css` / `glass.md` / `logo-catchr.md` | Referencias; no cambiadas aquí |

**Repo:** esta entrega **no** modifica `/workspace/saas-docs` ni hace git.
