# Landing v4 — Minimal Catchr

> 05/11/2026 · Spec corta para reemplazar la landing del PR #32 (estilo desmodus).  
> Marca: **Catchr** · tagline **«Pilla los ganadores antes que nadie.»** · tokens `docs/specs/design/tokens.v4.css` · fondo `#000` · foreground `#F5F5F5` · verde metálico solo en `Button variant="action"`.  
> Preview del fondo: `landing-v4-bg-preview.html` (+ PNG si existe).  
> Claude Code: no tocar `saas-mvp` hasta que el CTO encole el prompt.

---

## 1) Dirección y secciones (máx. 4)

**Idea:** una página casi vacía. Tipografía grande, mucho aire, cero cards de cristal, cero marquee, cero FAQ. El fondo (ondas + partículas) hace el trabajo visual; el copy es mínimo.

### Secciones

| # | ID | Qué es | Copy orientativo (ES) |
|---|----|--------|------------------------|
| 1 | `#hero` | Hero a viewport | Nav: logo Catchr + «Entrar» + CTA «Empezar». Titular: **Catchr**. Sub: **Pilla los ganadores antes que nadie.** Dos botones: `Empezar gratis` (`variant="action"`) · `Ver ads` (ghost/blanco). Debajo, 1 línea mono 13 px: `Spy de ads · Shopify · Creatives con IA`. Sin radar grande. |
| 2 | `#producto` | Tres pilares en fila, texto plano | Label mono: `Qué hace`. Tres columnas sin borde: **Detecta** — «Señales de Meta, TikTok y Google antes de que se saturen.» · **Decide** — «Score, duración y variantes en una sola vista.» · **Actúa** — «Guarda el ad, conecta Shopify y genera creatives.» Separador: solo un `gap` grande, sin líneas. |
| 3 | `#precios` | Pricing mínimo | Label: `Precios`. Dos planes en texto (no cards glass): **Starter** / **Pro** con 1–2 bullets y precio. CTA Pro = `variant="action"`. Enlace texto «Enterprise →» (blanco). |
| 4 | `#cta` | Cierre + footer | Titular corto: **Listo cuando tú lo estés.** Botón action + link Entrar. Footer: Catchr · Soporte · Legal. Sin newsletter. |

**Por qué estas 4:** cubren promesa → producto → precio → acción. Todo lo demás de la v3 era repetición o ornamentación.

### Tipografía (Geist Sans / Mono)

| Rol | Size | Weight | Tracking | LH | Max-width |
|-----|------|--------|----------|----|-----------|
| H1 hero | `clamp(3.5rem, 12vw, 7.5rem)` | 500–600 | `-0.04em` | 0.95 | 12 ch (nombre) |
| Sub hero | `clamp(1.125rem, 2.2vw, 1.5rem)` | 400 | `-0.01em` | 1.35 | 28 rem |
| Label mono | `0.75rem` / 12–13 px | 500 | `0.14em` | 1 | — · `uppercase` |
| H2 sección | `clamp(1.75rem, 4vw, 2.75rem)` | 500 | `-0.03em` | 1.1 | 18 rem |
| Cuerpo | `1rem–1.125rem` | 400 | 0 | 1.5 | 36 rem |
| Precio | `clamp(2rem, 5vw, 3rem)` | 500 · tabular | `-0.02em` | 1 | — |

Espaciado vertical: hero `min-h-[100svh]` con contenido centrado; entre secciones `padding-block: clamp(6rem, 14vh, 10rem)`; entre pilares `gap: clamp(2rem, 4vw, 4rem)`. Contenido `max-w-5xl` / `mx-auto` / `px-6`.

### Eliminar respecto a v3 / #32

- Marquee, WhatItDoes, Benefits (cards), HowItWorks, WhyUs, Signals, Faq.
- Cards glass, tilt/glare, bordes metal en marketing.
- Quiet Radar grande del hero (barrido + blips + chip).
- Divisores, glows de color, orbes, grid de «señales» mock.
- Copy largo y comparativas TrendTrack.
- Partículas **solo en el hero** → pasan a fondo fixed de toda la página (integradas con las ondas).

---

## 2) Fondo — campo de ondas + partículas

### Comportamiento

- Canvas `position: fixed; inset: 0; z-index: 0; pointer-events: none` sobre `#000`.
- El `<main>` va a `z-index: 1; position: relative`. **Sin divisores** de sección: el campo es continuo.
- Ondas: líneas horizontales blancas tenues que ondulan despacio (malla 1D apilada).
- Partículas: puntos blancos muy tenues (reusar espíritu de `ParticleNetwork`, sin aristas de red o con aristas al 4 % max).
- Cursor: las ondas cercanas se desplazan en Y (atracción suave).
- Scroll: fase global `+= scrollY * k` (parallax de fase, no de posición del canvas).
- `prefers-reduced-motion: reduce` → un solo frame estático (ondas en fase 0, sin rAF).
- Objetivo **60 fps**.

### Referencias (URLs verificadas 05/11/2026)

1. **[ReactFrame — Wave Lines](https://reactframe.com/components/wave-lines)** (HTTP 200)  
   - **Tomar:** líneas finas Perlin, mouse que mueve timing/altura, `lineCount`≤60, DPR cap 2, pause offscreen/hidden, reduced-motion → 1 frame, fallback sin WebGL.  
   - **No tomar:** gradiente violeta (`colorB`), blur alto (`lineBlur` 10), dependencia premium; nosotros monocromo blanco tenue.

2. **[Framer — Wavy Grid](https://www.framer.com/marketplace/components/wavy-grid/)** (HTTP 200)  
   - **Tomar:** terreno de senos en capas, reacción al cursor con lerp, vignette a negro.  
   - **No tomar:** glow de elevación multicolor, look «cyber grid» denso, Framer/WebGL2 empaquetado.

3. **[CodePen — Interactive WebGL Shader Grid (VoXelo)](https://codepen.io/VoXelo/pen/EaxxzxO)** (carga vía WebFetch; CF puede 403 a bots)  
   - **Tomar:** fullscreen quad WebGL a pelo, uniforms `iTime` / `iMouse` / `iResolution`, distorsión local al cursor.  
   - **No tomar:** paleta psicodélica, bloom/CA pesados, brazos polares; demasiado «demo».

*(Descartado three.js mesh: [Mesh Line Waves](https://codepen.io/cpandya/pen/YzYOVBv) — idea de malla ok, peso de three.js no.)*

### Técnica recomendada (MVP)

| Opción | Peso aprox. gzip | Veredicto |
|--------|------------------|-----------|
| **Canvas 2D** (recomendado) | **~3–5 KB** JS propio (+0 deps) | Suficiente para 36–48 líneas × 96 pts + partículas a 60 fps. Encaja con el `ParticleNetwork` actual. |
| WebGL a pelo (1 quad + FS) | ~4–6 KB JS+GLSL | Mejor si subimos a malla 2D densa; más código de boilerplate. |
| three.js | ~150 KB+ | **No** en MVP. |

**Elegir Canvas 2D** para v4. Misma API de pause/DPR/reduced-motion. Upgrade a WebGL solo si el profiler baja de 50 fps en móvil mid-range.

### Parámetros concretos

```
Ondas (desktop):
  lines            = 40
  pointsPerLine    = 96
  amplitude        = 18 px          # pico base
  frequency        = 1.25 ciclos / ancho viewport
  speed            = 0.35 rad/s     # fase temporal
  secondaryAmp     = 0.35 * amp     # 2ª senoide, freq * 2.1
  opacity          = 0.07           # stroke rgba(245,245,245,0.07)
  opacityEdgeFade  = vignette vertical 0→1 en 12% superior/inferior
  strokeWidth      = 1 px (* dpr, max 1.25 CSS px)
  lineGap          = height / (lines + 1)

Cursor:
  radius           = 220 px
  strength         = 28 px          # desplazamiento Y máximo
  falloff          = smoothstep (1 - d/radius)^2
  lerp             = 0.08 / frame   # mouse suavizado

Scroll:
  phasePerPx       = 0.0012 rad/px  # phase += scrollY * phasePerPx

Partículas:
  count            = 48 (desktop) / 24 (móvil)
  size             = 1.0–1.6 CSS px
  opacity          = 0.10–0.18
  drift            = 4 px/s max
  links            = off  # o alpha 0.04 si se quieren 1–2 aristas

Rendimiento:
  dprMax           = 1.75 (desktop) / 1.5 (móvil)
  mobile.lines     = 24
  mobile.points    = 64
  pause            = document.hidden || !IO.isIntersecting(canvas)
  fallback         = sin canvas: fondo #000 plano (ok)
```

### Pseudocódigo (Canvas 2D)

```js
// por frame (si !reducedMotion && visible)
const t = performance.now() / 1000;
const phase = t * SPEED + scrollY * PHASE_PER_PX;
const mx = lerp(mx, targetMx, 0.08), my = lerp(my, targetMy, 0.08);
ctx.clearRect(0, 0, w, h);
for (let i = 0; i < lines; i++) {
  const baseY = (i + 1) * (h / (lines + 1));
  ctx.beginPath();
  for (let j = 0; j < points; j++) {
    const x = (j / (points - 1)) * w;
    const nx = j / (points - 1);
    let y = baseY
      + Math.sin(nx * Math.PI * 2 * FREQ + phase + i * 0.35) * AMP
      + Math.sin(nx * Math.PI * 2 * FREQ * 2.1 + phase * 1.3) * AMP * 0.35;
    const d = Math.hypot(x - mx, baseY - my);
    if (d < RADIUS) {
      const f = (1 - d / RADIUS); y += STRENGTH * f * f;
    }
    j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(245,245,245,0.07)';
  ctx.lineWidth = 1; ctx.stroke();
}
// partículas: update + fillRect 1×1
```

Shader mínimo (si más adelante WebGL) — idea: `y = uv.y - i/N; d = abs(y - amp*sin(uv.x*freq + t)); col = smoothstep(w,0.,d) * 0.07;` en bucle de líneas; mouse desplaza `uv` local.

---

## 3) Qué se mantiene / radar

| Mantener | Cómo |
|----------|------|
| Marca Catchr | `BRAND_NAME`, wordmark/Pulse Mark mono `#F5F5F5`, sin verde en logo (ver `logo-catchr.md`). |
| Tagline | «Pilla los ganadores antes que nadie.» |
| Verde metálico | Solo `Button variant="action"` (CTA Empezar / Pro). Ghost/secundarios en blanco. |
| Tokens v3 | `#000` / `#0A0A0A` / `#F5F5F5` / action `#C8F54A→#8FCE00`. Geist via `next/font`. |

**Radar:** el Quiet Radar a 520 px **no encaja** con minimalismo extremo (compite con el H1 y con las ondas).  
**Sustituto:** Pulse Mark oficial pequeño (28–36 px) en la nav / sobre el H1; opcional **2 anillos estáticos** (blanco 6 %) de diámetro ~min(420px,70vw) centrados detrás del titular, **sin barrido ni blips**. El movimiento lo dan las ondas. Con reduced-motion: anillos + mark sin animación (ya estáticos).

---

## 4) A11y, perf, aceptación

### Reduced-motion / perf

- `matchMedia('(prefers-reduced-motion: reduce)')` → dibujar 1 frame, cancelar rAF.
- `visibilitychange` + `IntersectionObserver` → pausar.
- DPR `Math.min(devicePixelRatio, dprMax)`.
- Móvil: menos líneas/puntos/partículas (tabla §2).
- Sin WebGL required; Canvas 2D o nada.

### Criterios de aceptación

1. Landing con **≤ 4 secciones** listadas; eliminados Marquee/Benefits/Faq/etc.
2. Fondo fixed continuo (ondas + partículas) en toda la página; sin divisores.
3. Reacción leve a cursor y scroll; 60 fps en desktop mid-range (DevTools Performance).
4. `prefers-reduced-motion: reduce` → frame estático, sin rAF.
5. Cero verde fuera de `variant="action"`; logo/mark monocromo.
6. Sin Quiet Radar animado; mark pequeño ± anillos estáticos ok.
7. Contraste texto `#F5F5F5` sobre `#000` ≥ 17:1; CTAs action con fg `#09090B`.
8. Lighthouse perf no regresa >150 KB JS extra por el fondo (Canvas 2D inline/chunk < 8 KB gzip).

### Checklist Claude Code

- [ ] `git pull --rebase` en la rama que indique el CTO; no editar docs desde apps.
- [ ] Actualizar `BRAND_NAME` / tagline si el working tree aún dice WinSignal.
- [ ] Reescribir `(marketing)/page.tsx` → Hero, Producto, Precios, CTA+Footer.
- [ ] Borrar o dejar de importar secciones sobrantes.
- [ ] Nuevo `WaveField` (Canvas 2D) fixed; integrar o reemplazar `ParticleNetwork`.
- [ ] Quitar Quiet Radar del hero; Pulse Mark 28–36 px; anillos estáticos opcionales.
- [ ] Botones: primary CTA = `action`; secundarios blancos/ghost.
- [ ] CSS: tipografía clamp de §1; mucho padding; sin `.glass` en marketing.
- [ ] Hooks: reduced-motion, visibility, IO, resize debounce.
- [ ] Probar móvil (24 líneas) y desktop (40); captura antes/después.
- [ ] No introducir three.js ni shaders de color.

---

## Archivos

| Ruta | Rol |
|------|-----|
| `docs/design/landing-v4-minimal.md` | Esta spec |
| `docs/design/landing-v4-bg-preview.html` | Prototipo autónomo del fondo |
| `docs/design/landing-v4-bg-preview.png` | Captura (si generada) |
| `docs/specs/design/tokens.v4.css` | Tokens (no cambiar aquí) |
| `docs/specs/design/glass.md` §b / §b.1 | Quiet Radar / Pulse Mark (referencia; radar grande no se usa en v4) |
