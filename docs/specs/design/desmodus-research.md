# Investigación de estilo: desmodus.co → WinSignal (B/N)

Fecha: 05/11/2026 (Europe/Madrid). Fuentes: HTML de `https://desmodus.co/` y sus hojas `/_nuxt/entry.BasJ6ljf.css`, `LandingSection`, `WhatWeDoSection`, `HowWeWorkSection`, `WhyDesmodusSection`, `Footer`, `Dropdown` y `Mark` (descargadas con curl), más una captura con Chrome headless a 1440×900 (el canvas WebGL del hero no se renderiza en headless).
Leyenda: **[V]** verificado en el HTML/CSS · **[I]** inferido o decisión nuestra.

## 1. Qué es Desmodus a nivel visual
- Sitio Nuxt; `<html data-theme="dark">` por defecto y `<meta name="theme-color" content="#000000">` **[V]**. Hay tema light (`:root[data-theme=light]`) pero el default es dark **[V]**.
- Estética "intel/tech": negro casi puro, tipografía grande y fina, etiquetas mono en MAYÚSCULAS con tracking muy abierto, hairlines blancas al 10–24 %, iluminación (filamentos y anillos de luz en canvas) como único "color" **[V]** (copy alt-text de las ilustraciones + CSS `box-shadow` con halos blancos).
- **No usa violeta ni fucsia.** Su único acento cromático es un **coral/rojo** (hue 27) **[V]**. WinSignal v3 sigue su monocromo; su coral se sustituye por el metal verde **solo** en botones de acción (brief CMO v3). No se usa coral.

## 2. Paleta (dark, landing) **[V]**
| Token Desmodus | oklch | ≈ hex | Equivalente WinSignal |
|---|---|---|---|
| `--color-landing-paper` | oklch(12% .002 285) | #060606 | `background` #09090B |
| `--color-landing-paper-raised` | oklch(15.5% .002 285) | #0C0C0D | — |
| `--color-landing-surface` | oklch(19% .002 285) | #141415 | `card` #121214 |
| `--color-landing-surface-high` | oklch(23% .002 285) | #1D1D1E | `popover`/`muted` #1C1C22 |
| `--color-landing-ink` | oklch(94% .002 285) | #EBEBEC | `foreground` #FAFAFA |
| `--color-landing-secondary` | oklch(77% .003 285) | #B4B4B6 | — |
| `--color-landing-muted` | oklch(62% .003 285) | #868688 | `muted-foreground` #A1A1AA |
| `--color-landing-rule` / `-strong` | blanco 11 % / 24 % | — | `border` #27272A, `sidebar-border` blanco 6 % |
| `--color-landing-action` / `-ink` | oklch(95% .002 285) / oklch(13% …) | #EEEEF0 / #070708 | `inverse` / `inverse-foreground` |
| `--color-accent` | oklch(61% .22 27) | #EA3130 | **no se copia** → metal `action` #C8F54A (solo botones) |
| `--color-accent-strong` (dark) | oklch(70% .18 27) | #FA695E | **no se copia** → `foreground` #F5F5F5 |
| `--color-focus` (dark) | oklch(72% .16 27) | #F9786C | **no se copia** → `ring` #C8F54A |
| `--color-success` (dark) | oklch(70% .12 155) | #59B47D | mantenemos `success` #22C55E |

Hue neutro 285 (zinc frío) **[V]** coincide con los neutros del brief v2 (#09090B/#121214/#27272A son zinc) **[I]**.

## 3. Tipografía **[V]**
- Display: **Geist Variable** (`--font-display`, `--ds-display`).
- Cuerpo: **IBM Plex Sans** 400/500/600 (`--font-body`).
- Mono/labels: **Geist Mono Variable** (`--font-mono`, `--font-landing-label`) y **Martian Mono** (`--ds-mono`). Además se cargan Archivo Narrow, JetBrains Mono y Cormorant Garamond para secciones concretas.
- Escala fluida: display `clamp(2.5rem, 4vw, 4.75rem)`, h2 `clamp(1.75rem, 3.2vw, 3.5rem)`, body `clamp(1rem, 1.1vw, 1.125rem)`, label `clamp(.6875rem, .78vw, .8125rem)`; medida de texto 68ch.
- Tracking: titulares −0.02em; labels en mayúsculas +0.09em a +0.38em.

**Decisión WinSignal [I]:** la app usa **Geist** (paquete `geist`, decisión CTO; hoy carga Inter); Geist Mono para cifras. IBM Plex Sans y Martian Mono = opcionales para la landing (post-MVP).

## 4. Forma, línea y movimiento **[V]**
- Radios mínimos: control 0.125rem, control landing 0.375rem, panel 0.75rem, pill 999px.
- Hairlines: 0.5px (landing) y 1px; regla "bold" de 3px.
- Sombras casi inexistentes; el relieve sale de gradientes verticales translúcidos (`--gradient-landing-panel`: oklch 22 %→15 % con alpha 0.88→0.72).
- Movimiento: `--ease-out: cubic-bezier(.16,1,.3,1)`; micro 120 ms, corto 180–220 ms, reveal 720 ms.
- Layout: frame máx. 120rem, gutter `clamp(1.25rem, 5vw, 6rem)`, header 4.5rem.

## 5. Propuesta para WinSignal (aplicada en tokens v3, brief CMO definitivo)
1. **Dark como `:root`**, sin variante light (CTO). Fondo/sidebar #000, paper (panel) #0A0A0A, card #121212, elevado #1A1A1A, hairline blanco 11 % / 24 %, texto #F5F5F5 / #C4C4C4 / #9A9A9A **[V brief v3]**.
2. **Monocromo como Desmodus**; jerarquía por luminancia y glows blancos (`shadow-glow-white`). Única excepción cromática: botones de acción en metal verde "Metal Signal" (#E8FF8A → #C8F54A → #8FCE00, texto #09090B) en lugar del coral **[V brief v3]**.
3. **Labels mono en mayúsculas** (`font-mono text-2xs uppercase tracking-[0.12em] text-muted-foreground`) para cabeceras de tabla y metadatos del ad card: es barato y da el tono "intel" **[I]**. *Opcional; no se incluye en el prompt 10 (fuera de alcance: no toca componentes).*
4. **Hairlines antes que sombras:** `shadow-card` = borde blanco 6 % + sombra negra **[I]** (ya en tokens).
5. Radios: se mantienen los de v1 (8/12/16 px) para no rehacer componentes; Desmodus es más cuadrado (2–6 px). Endurecer radios = post-MVP **[I]**.
6. Landing (post-MVP): display Geist con tracking −0.02em, escala fluida como la de Desmodus y labels mono con tracking ancho **[I]**.
