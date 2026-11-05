# Logo Catchr — spec del wordmark a paths (para Claude Code)

> 05/11/2026 · Rebrand WinSignal → **Catchr** (PR #33, 7512788). Los horizontales `logo-catchr.svg` y `logo/catchr-logo-horizontal*.svg` (viewBox `0 0 239 64`) siguen dibujando «WinSignal» con paths; hay que regenerarlos. El **Pulse Mark no cambia** (geometría oficial: `logo/catchr-pulse-mark-mono.svg`, glass.md §b). Monocromo: **ni verde ni metal en el logo**.
> Referencia ya generada con Geist real: `logo/reference/` (SVG + PNG + script). Se puede copiar tal cual tras pasar la checklist §5.

## 1. Wordmark
| Parámetro | Valor |
|---|---|
| Texto / caja | **«Catchr»**: C mayúscula, resto minúsculas. Nunca «CATCHR», «catchr» ni «CatchR» |
| Fuente | Geist Sans **600 SemiBold**, archivo estático `geist/dist/fonts/geist-sans/Geist-SemiBold.ttf` (paquete `geist`) |
| Cuerpo | **33.803 u** (= cap-height 24 u / capHeight 0.710 de Geist) |
| Tracking | **−0.025em** (= −0.845 u entre letras; ninguno tras la «r») |
| Cap-height | **24 u**: de y=20 a y=44, igual a la altura del glifo del Pulse Mark (trazo vertical `M22 20v24`) |
| Línea base | **y = 44**, la misma que el pie del glifo; la «C» rebasa 0,5 u (overshoot óptico, correcto) |
| Ascendentes | «t» y «h» llegan a y≈21,7 / 20; sin descendentes |

Convención de capitalización: en texto corrido y UI, «Catchr» (como nombre propio; `BRAND_NAME = "Catchr"`). El wordmark respeta la misma caja; no se usan mayúsculas de estilo ni en labels mono (en labels `uppercase` sale «CATCHR» por CSS, pero eso es tipografía de UI, no el logo).

## 2. Proporción y espaciado con el Pulse Mark
Rejilla de 64 u de alto (1 u = 1 px a 64 px de alto).

| Medida | Valor |
|---|---|
| Chip | `rect x=4 y=4 56×56 rx=12` (#1A1A1A→#0A0A0A, borde blanco 18 %), glifo `stroke #F5F5F5` + glow 1,2 (sin cambios) |
| Altura mark : wordmark | chip 56 u : cap 24 u (2,33 : 1); glifo 24 u = cap 24 u (1 : 1) |
| Gap | **12 u** del borde derecho del chip (x=60) a la tinta de la «C» (x=72) = ½ cap-height |
| Margen derecho | 4 u tras la tinta de la «r» (igual que el inset del chip) |
| Zona de respeto | **12 u** (½ cap) alrededor del viewBox; nada (texto, borde, otra marca) dentro |
| Tamaño mínimo | horizontal con chip: **24 px de alto** (~68 px de ancho); mono sin chip: **16 px de alto**; mark solo: 16 px (favicon) |
| Mono sin chip | glifo `viewBox 16 16 …`; gap 12 u desde la tinta del glifo (x≈49,75) → «C» en x=62 |

## 3. Variantes
| Archivo | Contenido | Color |
|---|---|---|
| `logo-catchr.svg` (= `logo/catchr-logo-horizontal.svg`) | chip + glifo + wordmark | wordmark `fill="#F5F5F5"` (sobre oscuro) |
| `logo/catchr-logo-horizontal-on-light.svg` | chip (se mantiene negro) + wordmark | wordmark `fill="#09090B"` (sobre claro) |
| `logo/catchr-logo-horizontal-mono.svg` **(nuevo)** | glifo sin chip + wordmark | todo `currentColor` (stroke del glifo y fill del texto) |
| `logo/catchr-pulse-mark.svg` | solo mark con chip | sin cambios |
| `logo/catchr-pulse-mark-mono.svg` | solo glifo `currentColor` | sin cambios |
| `logo/catchr-favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-icon.png`, `icon-512.png` | solo mark | sin cambios (no llevan texto) |
| App: `apps/web/public/brand/{favicon,pulse-mark-mono}.svg`, `src/app/icon.svg`, `apple-icon.png`, `favicon.ico` | solo mark | sin cambios; el wordmark de la app es texto vivo (`logo.tsx`, `{BRAND_NAME}`, `font-semibold tracking-[-0.02em]`): opcional alinear a `tracking-[-0.025em]` |

Prohibido en cualquier variante: verde (#C8F54A/#8FCE00/#E8FF8A), gradiente metal, violeta, sombras de color. Glow solo blanco y solo en el glifo del chip.

## 4. Archivos de salida, viewBox y requisitos
| Archivo | viewBox | width × height |
|---|---|---|
| `docs/specs/design/logo-catchr.svg` | `0 0 182 64` (antes 239) | 182 × 64 |
| `docs/specs/design/logo/catchr-logo-horizontal.svg` | `0 0 182 64` | 182 × 64 |
| `docs/specs/design/logo/catchr-logo-horizontal-on-light.svg` | `0 0 182 64` | 182 × 64 |
| `docs/specs/design/logo/catchr-logo-horizontal-mono.svg` | `16 16 156 32` | 156 × 32 |

Cálculo del ancho: tinta de la «r» termina en x=177,26 → `ceil + 4` = 182. Mono: 167,26 → 172 → ancho 156 desde x=16.

Requisitos de conversión:
- **Sin `<text>`** ni `@font-face`: un único `<path>` para el wordmark (glifos de `Geist-SemiBold.ttf` con fontTools `SVGPathPen` + `TransformPen(scale, 0, 0, −scale, x, 44)`), coordenadas a 2 decimales.
- Mono: `fill="currentColor"` en el path y `stroke="currentColor"` en el glifo; sin `style="color:…"` en el `<svg>`.
- Alineación a píxel: baseline y=44 y cap y=20 enteros; tinta izquierda de la «C» en x entero (72 / 62); viewBox con enteros.
- `role="img" aria-label="Catchr"` + `<title>Catchr</title>`; ids de `<defs>` únicos por archivo (`cl-*`, `cll-*`).
- Script de referencia: `python3 docs/specs/design/logo/reference/gen-catchr-wordmark.py <dir_salida> apps/web/node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf` (requiere `fonttools`). Debe dar `W 182` y `Wm 156`.

## 5. Checklist de verificación
- [ ] Ningún SVG contiene `<text` ni `font-family`: `rg -n "<text|font-family" docs/specs/design/logo-catchr.svg docs/specs/design/logo/*.svg` → vacío.
- [ ] Sin rastro del nombre anterior: `rg -n -i "winsignal" --glob '*.svg' docs apps/web` → vacío (comprueba `aria-label`, `<title>` e ids).
- [ ] Sin el dibujo anterior: los horizontales ya no tienen `viewBox="0 0 239 64"`: `rg -n '0 0 239 64' --glob '*.svg' .` → vacío.
- [ ] Sin color de acción: `rg -n -i "C8F54A|8FCE00|E8FF8A|A855F7" docs/specs/design/logo* apps/web/public/brand apps/web/src/app/icon.svg` → vacío.
- [ ] Render visual (Chrome headless) a 128, 32 y 24 px sobre #000 y #F5F5F5: se lee «Catchr», la «C» empieza 12 u tras el chip, la base de las letras coincide con el pie del glifo. Comparar con `logo/reference/catchr-wordmark-reference.png`.
- [ ] La versión mono hereda color: dentro de un `<span style="color:#09090B">` sale negra.
- [ ] `git diff --stat` solo toca los 3 horizontales + el nuevo mono (+ README/§ de archivos si se lista el mono). Mark, favicon e iconos sin cambios.
