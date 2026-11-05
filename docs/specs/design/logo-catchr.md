# Logo catchr — spec del wordmark a paths (para Claude Code)

> 05/11/2026 · Rebrand WinSignal → Catchr (PR #33, 7512788). **Wordmark en minúsculas: `catchr`** (spec CMO vía CTO). Los horizontales `logo-catchr.svg` y `logo/catchr-logo-horizontal*.svg` (viewBox `0 0 239 64`) siguen dibujando «WinSignal» con paths; hay que regenerarlos. El **Pulse Mark no cambia** (geometría oficial: `logo/catchr-pulse-mark-mono.svg`, glass.md §b). Monocromo: **ni verde ni metal en el logo**.
> Referencia ya generada con Geist real: `logo/reference/` (SVG + PNG + script). Se puede copiar tal cual tras pasar la checklist §5.

## 1. Wordmark
| Parámetro | Valor |
|---|---|
| Texto / caja | **`catchr`, todo en minúsculas** (spec CMO, corrección CTO 05/11). Nunca «Catchr», «CATCHR» ni «CatchR» en el logo |
| Fuente | Geist Sans **600 SemiBold**, archivo estático `geist/dist/fonts/geist-sans/Geist-SemiBold.ttf` (paquete `geist`) |
| Cuerpo | **33,803 u** (= 24 u / 0,710, altura de ascendente de la «h» en Geist SemiBold) |
| Tracking | **−0.025em** (= −0,845 u entre letras; ninguno tras la «r») |
| Métrica alineada | **ascendentes de «t»/«h» = alto del glifo del Pulse Mark**: la «h» va de y=20 a y=44 (24 u), igual que el trazo vertical `M22 20v24`. La «t» llega a y≈21,7 (659/1000) |
| x-height | 18,05 u (534/1000): de y≈25,95 a y=44 (no es entera; la que manda es la base) |
| Línea base | **y = 44**, la del pie del glifo; «c» y «a» rebasan 0,4 u por debajo (overshoot óptico, correcto) |

**Por qué ascendentes = glifo (opción A) y no x-height = glifo (opción B).** Las dos se renderizaron a 128, 32 y 24 px sobre #000 (lámina de comparación descartada; la elegida en `logo/reference/catchr-wordmark-reference.png`):
- **A (elegida)**: cuerpo 33,8 u. Los astiles de «t»/«h» rematan exactamente con el trazo vertical del mark, la base coincide con su pie y el cuerpo de las minúsculas (18 u) queda a ~¾ del glifo: el lockup se lee como una sola pieza, el chip sigue siendo el elemento dominante (56 u vs 24 u) y el ancho total (177 u) apenas cambia respecto al anterior.
- **B (descartada)**: cuerpo 44,9 u. La x-height iguala el glifo pero los ascendentes suben a y≈12, casi hasta el borde del chip (y=4), el wordmark pesa más que el mark y el lockup crece a 210 u. A 24 px gana algo de legibilidad, pero se resuelve mejor subiendo el tamaño mínimo (§2) que desequilibrando la marca.

Convención de capitalización: el **logo** es siempre `catchr` en minúsculas. En texto corrido y UI el nombre sigue la regla de `main` (`BRAND_NAME` y tagline sin cambios en esta spec); si el CMO quiere también la UI en minúsculas, es un cambio aparte en `brand.ts`. En labels `uppercase` sale «CATCHR» por CSS: es tipografía de UI, no el logo.

## 2. Proporción y espaciado con el Pulse Mark
Rejilla de 64 u de alto (1 u = 1 px a 64 px de alto).

| Medida | Valor |
|---|---|
| Chip | `rect x=4 y=4 56×56 rx=12` (#1A1A1A→#0A0A0A, borde blanco 18 %), glifo `stroke #F5F5F5` + glow 1,2 (sin cambios) |
| Altura mark : wordmark | chip 56 u : ascendente 24 u (2,33 : 1) · glifo 24 u = ascendente 24 u (1 : 1) · x-height 18 u = ¾ del glifo |
| Gap | **12 u** del borde derecho del chip (x=60) a la tinta de la «c» (x=72) = ½ ascendente ≈ ⅔ x-height. El lado curvo de la «c» ya abre ópticamente; no hace falta compensar |
| Margen derecho | 4 u tras la tinta de la «r» (x=172,53 → 177), igual que el inset del chip |
| Zona de respeto | **12 u** alrededor del viewBox (= gap); nada (texto, borde, otra marca) dentro |
| Tamaño mínimo | horizontal con chip: **32 px de alto** (x-height ≈ 9 px; a 24 px queda en 6,8 px y la «a»/«c» se empastan); mono sin chip: **16 px de alto** (x-height 9 px); mark solo: 16 px (favicon) |
| Mono sin chip | glifo `viewBox 16 16 …`; gap 12 u desde la tinta del glifo (x≈49,75 → 50) → «c» en x=62 |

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

En los archivos de solo mark (`catchr-pulse-mark*.svg`, `catchr-favicon.svg`, `apps/web/public/brand/*.svg`, `src/app/icon.svg`) la geometría no cambia, pero `aria-label`/`<title>` pasan de «Catchr» a `catchr` (y «Catchr Pulse Mark» → `catchr Pulse Mark`).

Prohibido en cualquier variante: verde (#C8F54A/#8FCE00/#E8FF8A), gradiente metal, violeta, sombras de color. Glow solo blanco y solo en el glifo del chip.

## 4. Archivos de salida, viewBox y requisitos
| Archivo | viewBox | width × height |
|---|---|---|
| `docs/specs/design/logo-catchr.svg` | `0 0 177 64` (antes 239) | 177 × 64 |
| `docs/specs/design/logo/catchr-logo-horizontal.svg` | `0 0 177 64` | 177 × 64 |
| `docs/specs/design/logo/catchr-logo-horizontal-on-light.svg` | `0 0 177 64` | 177 × 64 |
| `docs/specs/design/logo/catchr-logo-horizontal-mono.svg` | `16 16 151 32` | 151 × 32 |

Cálculo del ancho: la tinta de la «r» termina en x=172,53 → `ceil + 4` = 177. Mono: 162,53 → 167 → ancho 151 desde x=16.

Requisitos de conversión:
- **Sin `<text>`** ni `@font-face`: un único `<path>` para el wordmark (glifos de `Geist-SemiBold.ttf` con fontTools `SVGPathPen` + `TransformPen(scale, 0, 0, −scale, x, 44)`), coordenadas a 2 decimales.
- Mono: `fill="currentColor"` en el path y `stroke="currentColor"` en el glifo; sin `style="color:…"` en el `<svg>`.
- Alineación a píxel: baseline y=44 y ascendente de la «h» y=20 enteros; tinta izquierda de la «c» en x entero (72 / 62); viewBox con enteros.
- `role="img" aria-label="catchr"` + `<title>catchr</title>`; ids de `<defs>` únicos por archivo (`cl-*`, `cll-*`).
- Script de referencia: `python3 docs/specs/design/logo/reference/gen-catchr-wordmark.py <dir_salida> apps/web/node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf` (requiere `fonttools`). Debe imprimir `SIZE 33.803 … W 177 … Wm 151`. Variables: `ALIGN=asc` (por defecto; `ALIGN=x` genera la opción B descartada) y `GAP=12`.

## 5. Checklist de verificación
- [ ] Ningún SVG contiene `<text` ni `font-family`: `rg -n "<text|font-family" docs/specs/design/logo-catchr.svg docs/specs/design/logo/*.svg` → vacío.
- [ ] Sin rastro del nombre anterior: `rg -n -i "winsignal" --glob '*.svg' docs apps/web` → vacío (comprueba `aria-label`, `<title>` e ids).
- [ ] Sin el dibujo anterior: los horizontales ya no tienen `viewBox="0 0 239 64"`: `rg -n '0 0 239 64' --glob '*.svg' .` → vacío.
- [ ] Sin color de acción: `rg -n -i "C8F54A|8FCE00|E8FF8A|A855F7" docs/specs/design/logo* apps/web/public/brand apps/web/src/app/icon.svg` → vacío.
- [ ] **Sin mayúsculas en el wordmark**: `rg -n "Catchr|CATCHR" docs/specs/design/logo-catchr.svg docs/specs/design/logo/*.svg` → vacío (`aria-label`/`<title>` = `catchr`), y en el render ninguna letra supera la altura de la «h» (y=20).
- [ ] Render visual (Chrome headless) a 128, 32 y 24 px sobre #000 y #F5F5F5: se lee `catchr`, la «c» empieza 12 u tras el chip, la «h» remata a la altura del glifo y la base coincide con su pie. Comparar con `logo/reference/catchr-wordmark-reference.png`.
- [ ] La versión mono hereda color: dentro de un `<span style="color:#09090B">` sale negra.
- [ ] `git diff --stat` solo toca los 3 horizontales + el nuevo mono (+ README/§ de archivos si se lista el mono). Mark, favicon e iconos sin cambios.
