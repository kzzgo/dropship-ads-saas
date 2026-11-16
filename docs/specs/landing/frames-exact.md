# Landing Catchr: calco estático exacto de los 4 frames (1440×900)

Referencia: `/workspace/screenshots/k-refs/catchr-4frames-exact.png` (recortes `catchr-frame-1..4-*.png`). Animaciones apagadas o en su estado final hasta que k apruebe el calco.

## Decisiones del CTO (16/11/2026), que mandan sobre las dos partes de abajo
1. **Escala:** uniforme ×1,951 (1440/738). La nav va arriba en su posición escalada y el bloque de contenido de cada frame se centra en vertical en los 900 px. Por eso las partes de abajo usan desplazamientos distintos, +47 y +82, al medir sobre recortes de distinta altura. «Scroll to explore» va anclado abajo.
2. **Margen izquierdo:** se respeta el de cada frame (77 px en F1 y 59 px en F2) porque k pide un calco exacto. No se unifica salvo que k lo diga.
3. **Marco fino del mock (alpha ≈0,05):** es el borde de la maqueta y no se reproduce.
4. **Fuente de verdad:** solo la imagen 4frames. No se usa `catchr-brief-2026-11-16.md` («Find what sells», #080808).
5. **Fuente:** Geist (ya está en el repo). La referencia parece Helvetica Neue o Neue Montreal, que es de pago. Si el diff tipográfico sigue alto, la alternativa libre es Inter Tight, aplicada solo a la landing.
6. **«test concepts» (F4):** se mantiene destacado como en la referencia.
7. **Medidas de baja confianza** (tipografías de las métricas, opacidades de bordes, puntos de control de curvas, glows y dígitos ilegibles): manda la imagen sobre la spec.
8. **Cifras:** son texto del mock, no datos reales.
9. **Fotos:** `/workspace/landing-photos-exact/` (Pexels, licencias en su CREDITS.md). Mientras no haya una zapatilla mejor, se usa la `ad-sneaker` actual.

---

# Catchr landing — frames 1 (Hero) y 2 (Intelligence), spec al píxel

Fuente: `/workspace/screenshots/k-refs/catchr-4frames-exact.png` (1536×1024) → recortes `catchr-frame-1-hero.png` y `catchr-frame-2-intelligence.png` (768×512 cada uno; son exactamente los mosaicos (0,0) y (768,0) del 4frames).
Todo medido con Python/PIL sobre los recortes. Los textos y cifras son **«texto del mock»** (no datos reales del producto).
Leyenda de fiabilidad: **M** = medido, **E** = estimado.

## 0. Escala y sistema de coordenadas

| Concepto | Valor |
|---|---|
| Ventana del mock (borde fino dentro del recorte) F1 | x 16.5→754.5, y 86.5→499 → **738 × 412.5 px** (aprox. 16:9) |
| Ventana del mock F2 | x 13→750, y 87→500 → **737 × 413 px** |
| **Factor de escala** | **s = 1440 / 738 = 1.951** (uniforme, igual en X e Y; F2 usa el mismo s) |
| Altura resultante | 412.5 × 1.951 = **805 px**; la sección es 900 → sobran **95 px** (el mock no tiene 16:10) |
| Resolución del aspecto | Escala uniforme por ancho. **Nav pegada arriba (y=0)**. El resto del contenido (titular, CTAs, visual, dashboard) se desplaza **+47 px** (centrado en el espacio sobrante). «Scroll to explore» anclado abajo: **+94 px**. Nada se recorta ni se deforma. |
| Origen de medida | F1 (ox,oy) = (16.5, 86.5); F2 = (13, 87) |
| Conversión | `X = (x_src − ox) × 1.951` ; `Y = (y_src − oy) × 1.951 + dy` con dy = 0 nav, **47 cuerpo**, 94 scroll |

- Todas las cajas de abajo están en **espacio 1440×900** `(x, y, w, h)`; entre paréntesis, la medida original en px de la imagen fuente cuando aporta.
- Las cajas de texto son **cajas de tinta** (bordes de los glifos), no line-boxes CSS. Para colocarlas, alinear por la tinta (izquierda de la primera letra y línea base).
- El borde fino que rodea cada frame en la referencia (α ≈ 0.04–0.06) es el marco del mock; **no forma parte de la sección** (ver dudas).
- Escalado de viewports reales: tomar 1440 como diseño base y escalar proporcionalmente (1 px = 100/1440 vw) en ≥1280; móvil queda fuera de esta spec.

## 1. Paleta (solo tokens permitidos)

| Token | Valor | Uso medido |
|---|---|---|
| Negro | `#000` (medido 0–1 en todo el fondo) | fondo de sección, interior de botones fantasma, avatares |
| Negro suave | `#030303` | sin zona medible >3; usar solo si hace falta un panel/gradiente base (E) |
| Blanco | `#FFF` | titulares, cifras, logo, texto de botones, arcos y esfera (con alpha) |
| Lima | `#C8FF45` | botón «Start for free» (medido (196,253,79)/(190,242,72) ≈ plano `#C8FF45`), foco de la esfera, deltas ↑, línea y área del gráfico, link «Explore intelligence», flecha de «Get started» |
| Alphas de blanco | T1 = 1.00 · T2 = 0.80 · T3 = 0.65 · T4 = 0.40 | texto (abajo, E: derivados del pico medido corregido por antialias de trazos finos) |
| Bordes | blanco α **0.10** (medido 0.08–0.10) | píldora nav, botón «Watch demo», dropdown, círculo scroll |
| Hairlines | blanco α 0.04–0.06 | rejilla y separadores del gráfico, divisores de métricas |

Colores fuera de paleta: ninguno relevante. Los grises del texto son blanco con alpha; los avatares son fotos B/N (luminancia media 55/255) → mapear a placeholder gris sobre `#000`.

## 2. Tipografía (estimación: la referencia parece Helvetica Neue / Neue Montreal, más estrecha que Geist)

Se usa **Geist** con tamaños ajustados al ancho medido y tracking negativo (donde aplica). Tras implementar, comprobar los **anchos objetivo** de cada texto (columna «ancho tinta») y corregir tracking ±0.01em.

| Rol | Familia / peso | Tamaño | Line-height | Tracking | Fiab. |
|---|---|---|---|---|---|
| Titular (F1 y F2) | Geist **300** (trazo medido 0.066em) | **96 px** (cap-height medida 70 px ⇒ 98–100 px; se baja a 96 para que el tracking no pase de −0.055em) | F1 **97 px** (pitch 96.6–97.6); F2 **94 px** | **−0.055em** | tamaño E, resto M |
| Subtítulo F1 | Geist 400 | 28 px | 41 px | −0.015em | M/E |
| Subtítulo F2 | Geist 400 | 24 px | 37 px | 0 | M/E |
| Nav links | Geist 400 | 14 px | — | 0 | M |
| Logo «CATCHR» | Geist 500, MAYÚSCULAS | 20 px | — | **+0.20em** (ancho 98) | E |
| «Get started» (píldora) | Geist 500 | 13 px | — | 0 | E |
| Botones hero | Geist 500 | 17 px | — | 0 | E |
| «Scroll to explore» | Geist 400 | 14 px | — | +0.03em | E |
| Link «Explore intelligence» | Geist 500 | 19 px | — | 0 | E |
| Dropdown «Last 30 days» | Geist 400 | 15 px | — | 0 | M |
| Etiqueta «Total Revenue» y título «Top Competitors» | Geist 400 | 16 px | — | 0 | M |
| Cifra grande «$482,930» | Geist 300 | **44 px** (alto de dígito medido 33 px ⇒ 46 px; se reduce por ancho) | 1 | −0.065em | E |
| Delta «↑ +12.4%» y deltas de métricas | Geist 400 | 18 px | — | 0 | E |
| Labels CTR/CPC/ROAS | Geist 400 | 18 px | — | 0 | M |
| Valores métricas «3.8%», «$1.24», «4.6x» | Geist 400 | 28 px | 1 | −0.03em | E |
| Tabla: rank / cifra | Geist 400 | 13 px | — | 0 | M |
| Tabla: nombre | Geist 400 | 14 px | — | −0.02em | M |

Alturas de referencia (para validar): cap-height titular 70 px; alto de dígito «$482,930» 33 px; cap nav ≈ 10 px.

## 3. Frame 1 — Hero

Texto literal: nav `CATCHR · Product · Ad Library · Intelligence · Pricing · Get started →`; titular `Know what works.` / `Make it win.`; sub `Discover winning ads, track stores` / `and test creatives.`; botones `Start for free →` y `Watch demo ▷`; `Scroll to explore` (con icono ↓ en círculo).

### 3.1 Cajas

| Elemento | Caja (x, y, w, h) 1440×900 | Fuente (px) | Estilo |
|---|---|---|---|
| Nav (banda) | 0, 0, 1440, **100** (sin línea inferior); padding izq **40**, der **32** (M: logo a x=42, píldora termina en 1408) | — | Centro vertical y=50 |
| Logo `CATCHR` | 42, 42, **98**, 18 (38,108 · 50×9) | — | blanco T1 |
| Link Product | 524, 43, 52, 16 (285,109) | — | blanco T3 (0.65) |
| Link Ad Library | 623, 43, 67, 19 | | T3 |
| Link Intelligence | 738, 43, 73, 19 | | T3 |
| Link Pricing | 857, 43, 46, 19 | | T3 |
| Hueco entre links | ≈ 48 px (M 24–25 px src) | | grupo centrado en x≈713 |
| Píldora «Get started →» | 1275, 30, **134 × 40**, radio 20 (670,102 · 68.5×20.5) | | borde 1px blanco α 0.10, fondo transparente; texto blanco α 0.9 (pico 222); flecha lima; padding-x 21 |
| Titular L1 `Know what works.` | tinta **79, 311, 714 × 72**; línea base Y=383 (src 57,222 · 366×37) | 96/97 | blanco T1 |
| Titular L2 `Make it win.` | tinta **79, 407, 458 × 74**; línea base Y=480 | | T1 |
| Sub L1 | 77, 526, 425 × 29 (src 56,332 · 218×15) | 28 | blanco T2 (0.80; pico 218–253) |
| Sub L2 | 77, 567, 224 × 21 | | T2 |
| Botón «Start for free →» | **77, 656, 198 × 52**, radio **7** (src 56,398.75 · 101.5×26.75) | texto 17/500 | relleno `#C8FF45` plano; texto `#000`; sin borde; glow `0 0 20px rgba(200,255,69,0.12)` (E); padding-x 31; texto→flecha gap 14; flecha 17 px de ancho |
| Botón «Watch demo ▷» | **301, 656, 191 × 52**, radio 7 | 17/500 | fondo `#000`; borde 1px blanco α 0.08–0.10; texto blanco T1; padding-x 31; gap 13; icono play 13 px |
| Gap entre botones | **26 px** (13 src) | | |
| Círculo scroll | 75, 830, **30 × 30** (src 55,463.5 · 15×15) | | borde 1px blanco α 0.12; flecha ↓ blanco α 0.7, ≈12 px |
| Texto `Scroll to explore` | 122, 836, 107 × 16 (src 79,467 · 55×8) | 14 | blanco T3 (0.65; pico 148 ⇒ 0.58 medido) |

Márgenes: contenido hero a **x=77** (F1) respecto al borde izq. de sección; nav a 42/32. Alineación vertical: base del sub L2 Y≈588 → top de botones 656 (gap 68 px).

### 3.2 Esfera, arcos, foco lima (todo en 1440×900, y ya con +47)

**Esfera** (M): centro **(1029, 440)**, radio **R = 258 px** (src centro (544,288), R 132; ajuste radial sobre el borde brillante, error ±3 px). Diámetro 516. Borde izquierdo X=771 (solapa 22 px bajo «works.», pero con α 0.04 ahí: no molesta; el texto va encima, z-order texto > arte).
- Es solo contorno + filamentos: **interior transparente/negro**, sin relleno.
- Aro: trazo blanco ~2 px, **alpha por sector** (ángulos en grados, 0=este, sentido horario con y hacia abajo): 255–285° (arriba) **0.40**; 285–345° (arriba-derecha, el más luminoso) **0.65–0.72**; 345–20° (derecha) 0.48 → 0.16; 20–100° (abajo-derecha / abajo) **0.14–0.16**; 100–150° (abajo-izquierda) **0.26**; 150–255° (izquierda y arriba-izquierda) **0.04–0.07**. Valores E con corrección de antialias.
- Brillo interior suave solo en el lado iluminado (arriba-derecha): franja de ~30 px hacia dentro, α 0.05–0.10 (M: lum 25–39 a 8 src px del aro).
- Halo exterior: despreciable (α <0.07 a 3–8 px, <0.01 a >16 px). No añadir glow exterior.
- Filamentos interiores: 40–60 hairlines casi invisibles (α 0.03–0.07, 1 px) tipo meridianos/malla fina que acaban en el aro; sobre todo en el cuarto inferior-izquierdo. (E, generativo; basta con ~40 curvas aleatorias suaves.)

**Foco lima descentrado** (M): **(1099, 396)** ⇒ offset respecto al centro de la esfera **(+70, −44) px** = (0.27 R a la derecha, 0.17 R hacia arriba) (src (579.8, 265.5)).
- Núcleo blanco r ≤ 3 px (α 1).
- Degradado radial (centro en el foco, alpha del lima `#C8FF45`, medido con la mediana por anillos):

| r (px) | 0–3 | 6 | 12 | 16 | 27 | 40 | 62 | 90 | ≥180 |
|---|---|---|---|---|---|---|---|---|---|
| color / alpha | `#FFF` 1.0 | lima 0.95 | lima 0.55 | 0.32 | 0.15 | 0.07 | 0.03 | 0.012 | 0 |

- Rayos de estrella: 8 hairlines lima α 0.25–0.30, largos en horizontal (≈100–110 px a izq. y der.) y 45–70 px en las otras direcciones (E; se ven como destello, no como rayos nítidos).
- Los arcos que pasan por el foco se tiñen de lima unos 40–60 px a cada lado (blanco→`#E8FFB0`).

**Arcos** (finos, largos, abiertos; todos convergen en el foco o pasan casi por él). Grosor **1 px** (±blur 0.5); polilíneas a suavizar con spline Catmull-Rom (puntos en 1440×900, M ±3 px). Se extienden hasta salirse de la sección:

| Arco | Puntos (X, Y) | Alpha (E, corregido) |
|---|---|---|
| **A** vertical, convexo a la izq. (círculo ≈ centro (1484, 282)\*, R ≈ 408; src c(777,207) R209) | (1187,3) (1150,54) (1099,147) (1078,257) (1090,360) **(1099,397)** (1121,460) (1172,545) (1197,585) | arriba 0.27 → 0.45 en Y 150–250 (junto a la esfera) → 0.40 en el foco → 0.10 hacia abajo hasta 0 |
| **B** diagonal arriba-izq → abajo-der | (573,−1) (688,99) (875,259) (1064,380) **(1099,397)** (1199,456) (1373,575) (1466,643) | 0.10 lado izq. · 0.22 cerca del foco · 0.15 lado der. |
| **C** casi recto desde el borde derecho, pasa el foco y se curva abajo-izquierda | (1466,311) (1330,346) (1156,385) **(1099,397)** (1015,411) (906,425) (824,460) (746,512) (682,581) (631,655) (610,735) (584,817) (575,893) | der. lejana 0.20 → 0.40–0.55 cerca del foco → 0.35 justo a su izq. → 0.08 (tramo medio) → 0.30 abajo-izq. |
| **D** hebra interior paralela a C (más brillante al pie) | (553,893) (566,849) (598,756) (637,692) (690,629) (746,575) (830,514) (902,464) (955,434) (1019,411) (1066,401) **(1099,397)** | 0.30–0.40 abajo-izq. → 0.12 medio → 0.35–0.50 cerca del foco |
| Hebra tenue extra | 1–2 hairlines más junto a C/D, α 0.05–0.08 | E |

\*Solo A se ha medido como círculo (rms 0.6 src px); B/C/D son curvas suaves.

**Neblina del suelo** (E): elipse difusa abajo-derecha, centro **(1138, 766)**, rx ≈ 420, ry ≈ 50, blanco α pico 0.06–0.10 con estrías horizontales finas (puntos más brillantes α ~0.15). **Estrías a la derecha de la esfera** (4–5 hairlines horizontales, X 1260→1440, Y 358→392, α 0.05–0.08).

Fondo general: `#000` puro (medido 0–1), sin ruido apreciable.

Material de validación: `frames-1-2/hero-art-preview.svg` (1440×900, geometría de esfera/arcos/foco con estos valores), `hero-art-render.png` y `compare-hero-art-ref-vs-svg.png` (izquierda referencia reescalada, derecha SVG). Es solo una ayuda de medida, **no** código del repo.

## 4. Frame 2 — Intelligence

Texto literal: `See the` / `signal.`; sub `Track your market with` / `real-time intelligence.`; link `Explore intelligence →`; dropdown `Last 30 days ⌄`; `Total Revenue`; `$482,930`; `↑ +12.4%`; `CTR 3.8% ↑ +0.2%`; `CPC $1.24 ↓ -3.7%`; `ROAS 4.6x ↑ +11.9%`; `Top Competitors`: `1 Nova Studio $1.2M ↑ +8.1%`, `2 Zenith Co $980K ↑ +6.3%`, `3 Aurum $910K ↑ +4.7%` (**todo texto del mock**).

Nav: idéntica a F1 (mismos valores; F2 se mide con ≤6 px de diferencia en el espaciado de links: logo 41, píldora 1276,30 132×40).

### 4.1 Layout de 3 columnas

| Columna | x | Notas |
|---|---|---|
| Texto izquierdo | **59** (F2; ojo: en F1 es 77) | titular, sub, link |
| Dashboard central | **507 → 975** (w 468) | dropdown, revenue, gráfica, métricas |
| Competidores | **1065 → 1393** | margen derecho 47 |
| Gap dashboard→competidores | 90 px | |

### 4.2 Cajas y estilos

| Elemento | Caja (x, y, w, h) | Fuente | Color / estilo |
|---|---|---|---|
| Titular L1 `See the` | tinta **60, 336, 297 × 72** (src 44,235 · 152×37) | 96/300/−0.055em | T1 |
| Titular L2 `signal.` | tinta **60, 429, 240 × 90** (incl. descendente de «g») | | T1; pitch entre líneas 94 px |
| Sub L1 `Track your market with` | 59, 552, 252 × 25 | 24/400 | T2 (0.80; pico 170) |
| Sub L2 `real-time intelligence.` | 59, 589, 236 × 25 | | T2 |
| Link `Explore intelligence →` | 59, 672, 201 × 22 (src 43,408 · 103×11) | 19/500 | lima `#C8FF45`; flecha lima ≈ 15 px; gap 14 |
| Dropdown `Last 30 days ⌄` | **506, 245, 137 × 40**, radio **6** (src 272.5,188.5 · 70×20.5) | texto 15 | borde 1px blanco α 0.10, fondo `#000`; texto blanco α 0.95 en x=521 (padding-izq 15); chevron ⌄ blanco α 0.7 centrado en x≈626 (padding-der ≈ 11) |
| `Total Revenue` | 507, 318, 103 × 14 | 16 | T3 |
| `$482,930` | 509, 351, **178 × 33** (alto de dígitos) | 44/300/−0.065 | T1 |
| Delta `↑ +12.4%` | 720, 360, 86 × 17 | 18 | lima; hueco cifra→delta ≈ 34 px; base alineada a la cifra grande ≈ Y 384 |
| Separador bajo gráfica | 507, 603, 468 × 1 | | blanco α 0.04 (E) |
| Métrica CTR | col X=507; label (507,638,35×16) · valor (507,673,60×23) · delta `↑ +0.2%` (507,710,76×16) | 18 / 28 / 18 | label T2; valor T1; delta lima |
| Métrica CPC | col X=704; label (704,640) · valor `$1.24` (704,671, 62×27) · delta `↓ -3.7%` (704,710, 70×16) | | delta **blanco α 0.9** (la bajada NO va en lima) |
| Métrica ROAS | col X=901; label (901,640) · valor `4.6x` (899,673, 53×23) · delta `↑ +11.9%` (901,710, 78×16) | | delta lima |
| Divisores verticales entre métricas | x = **644** y **841**, Y 636→730 (h 94), 1 px | | blanco α 0.05 |
| Columnas de métricas | X = 507 / 704 / 901 (pitch 197); los divisores caen 60 px antes del inicio de las columnas 2 y 3 | | M |
| `Top Competitors` | 1065, 318, 119 × 18 | 16 | T3 |
| Filas (3) | centros Y = **386, 449, 511** (pitch **62.5 px**) | | sin líneas separadoras |
| Rank (1,2,3) | x 1065, w≈6, centrado en la fila | 13 | T4 (0.40–0.5; pico 103) |
| Avatar | **1104, (centro Y −20), 41 × 41**, radio ≈ 5; centros Y 388 / 450 / 512 | foto B/N retrato | sin borde; fondo gris con gradiente (lum media 55/255) |
| Nombre | x **1169**, w 74 (Nova Studio) / 59 (Zenith Co) / 41 (Aurum) | 14 | blanco T2 (pico 166) |
| Cifra `$1.2M` | **alineada a la derecha en x = 1329**, w 35 | 13 | T3 (0.65–0.75) |
| Delta `↑ +8.1%` | x **1344**, w 49 → termina en 1393 | 13 | lima `#C8FF45` |

Columnas de la tabla (x): rank 1065 · avatar 1104 (→1145) · nombre 1169 · cifra (derecha) 1329 · delta 1344 → 1393.

### 4.3 Gráfica

Caja del gráfico: **x 507.8→974.5 (w 467), y 421→564 (h 143)**; línea base del área en **Y = 564**; el extremo final (975, 421) es el punto más alto. El texto «$482,930» (Y 351–384) queda por encima, en la misma zona que las rejillas altas.

**Forma de la línea** (spline suave; absolutos en 1440×900 y relativos a la caja `x/w, y/h` con y=0 arriba):

| # | X | Y | rel x | rel y |
|---|---|---|---|---|
| 1 | 508 | 544 | 0.000 | 0.860 |
| 2 | 537 | 537 | 0.061 | 0.808 |
| 3 | 567 | 540 | 0.126 | 0.832 (punto) |
| 4 | 597 | 532 | 0.191 | 0.774 |
| 5 | 628 | 518 | 0.258 | 0.677 |
| 6 | 661 | 517 | 0.329 | 0.672 |
| 7 | 674 | 516 | 0.355 | 0.665 (punto) |
| 8 | 693 | 507 | 0.396 | 0.603 |
| 9 | 726 | 488 | 0.467 | 0.469 (punto) |
| 10 | 757 | 482 | 0.534 | 0.425 |
| 11 | 784 | 486 | 0.592 | 0.456 (punto) |
| 12 | 821 | 474 | 0.672 | 0.371 |
| 13 | 844 | 469 | 0.720 | 0.334 (punto) |
| 14 | 874 | 470 | 0.785 | 0.343 |
| 15 | 892 | 466 | 0.822 | 0.316 |
| 16 | 911 | 453 | 0.864 | 0.220 |
| 17 | 927 | 438 | 0.898 | 0.119 |
| 18 | 944 | 427 | 0.935 | 0.042 |
| 19 | 960 | 424 | 0.969 | 0.015 |
| 20 | **975** | **421** | 1.000 | 0.000 (**punto final**) |

- Línea: **2 px** lima `#C8FF45` (núcleo casi blanco-lima en los picos), con glow `drop-shadow(0 0 6px rgba(200,255,69,0.5))` (E).
- **Área bajo la línea**: degradado vertical lima α **0.16** pegado a la línea → α **0.02** en la base (M: 0.14 a 8 src px bajo la línea, 0.016 junto a la base). Se recorta al borde inferior (Y=564).
- **Puntos** en los vértices 3, 7, 9, 11, 13: círculo blanco-lima Ø 6 px; **punto final** (975,421): Ø 9 px blanco con halo lima r≈8 px α 0.5 (E).
- **Rejilla vertical**: 9 hairlines de 1 px en X = **508, 567, 624, 674, 728, 784, 844, 912, 975**; base en Y=564. Las 6 primeras arrancan en **Y≈422**, α ≈ 0.04–0.05; las 3 últimas (844, 912, 975) son más altas, arrancan en **Y≈353** con degradado α 0.05 (arriba) → 0.20 (cerca de la línea). La del punto final (X=975) es la más visible: α 0.05 arriba → 0.30 en el tramo inferior (M: lum 91 / 255 a 6 src px del punto).
- Sin ejes ni etiquetas numéricas, sin rejilla horizontal.

### 4.4 Decoración de fondo F2 (muy tenue)
- Haz de 5–6 hairlines blancos que nace en el borde izquierdo (X=0, Y 201→221) y se abre hacia la derecha (a X=150 la banda mide Y 242→262); α 0.35 en el borde izq. → 0.03 a X≈270 (M: lum 84–118 a x=15, 35 a x=90, ~5 a x≥150).
- Un arco único casi invisible que sube desde cerca del dashboard hacia el borde superior derecho: (661,377) (794,318) (911,273) (1087,215) (1262,156) (1438,113), α 0.03–0.05, 1 px (E).
- Resto del fondo `#000`.

## 5. Resumen de valores clave

1. Escala **s = 1.951** (ancho), nav arriba, cuerpo +47, scroll +94; ventana 1440×805 centrada en 900.
2. Titular Geist 300, **96 px**, tracking **−0.055em**, lh 97 (F1) / 94 (F2), blanco; ancho L1 = 714 px.
3. Esfera: centro **(1029,440)**, R **258**; foco lima **(1099,396)**, núcleo blanco 3 px, halo lima hasta ~90 px.
4. Botón primario `#C8FF45` 198×52 r7 en (77,656); «Watch demo» 191×52 en (301,656), borde α 0.10.
5. Dashboard: columnas X 507/704/901, gráfica 507→975 × 421→564, línea lima 2 px + área α 0.16→0.02.
6. Tabla competidores: X 1065→1393, filas con pitch 62.5 (centros 386/449/511), avatar 41 px, delta lima.
7. Alpha de texto: T1 1.0 / T2 0.8 / T3 0.65 / T4 0.4; bordes 0.10.

## 6. Dudas / ambigüedades

1. **Aspecto 16:9 del mock vs sección 16:10**: se resuelve con escala por ancho + centrado vertical del cuerpo (+47). Si se prefiere pegar el contenido arriba (sin +47), restar 47 a todas las Y del cuerpo.
2. **F1 y F2 no son consistentes** (generados): márgenes izq. del texto 77 vs 59 y espaciado de nav ±6 px. Se ha medido cada uno tal cual; nav unificada con valores F1. Decidir si se unifica el margen a 77 o 59.
3. **Fuente**: la referencia es tipo Helvetica Neue (más estrecha que Geist). Con Geist los tamaños de titular/cifras se han bajado ~4–15 % respecto a la altura medida para no pasar de tracking −0.065em. Alternativa si k quiere fidelidad de forma: Inter Tight / Neue Montreal.
4. **Marco fino** alrededor de cada frame (α 0.05): se ha tratado como marco del mock y excluido. Confirmar.
5. **Alphas de texto pequeño** son estimados (el antialias reduce el pico); los de bordes y sectores del aro, M con corrección ×1.2–1.5.
6. El brief `catchr-brief-2026-11-16.md` del mismo directorio está **obsoleto** respecto al 4frames (habla de «Find what sells», #080808, etc.); esta spec sigue solo la imagen.
7. **Arte de la esfera**: filamentos, estrías y neblina son generativos en la referencia; aquí se dan geometría y alphas de las líneas principales, y el resto como estimación.
8. `#030303` no aparece como color distinguible en la referencia (todo mide 0–1).
9. El monto de la nav a 100 px de alto es una elección (no hay borde medible); el centro vertical sí está medido (Y≈50).

Scripts de medida en `frames-1-2/tools/` (solo documentación).


---

# Catchr — spec al píxel · Frame 3 (Ad Library) y Frame 4 (Create & Test)

Solo documentación. Fuente: `/workspace/screenshots/k-refs/catchr-4frames-exact.png` (1536×1024) y los recortes `catchr-frame-3-adlibrary.png` / `catchr-frame-4-createtest.png` (768×512, **idénticos píxel a píxel** a los cuadrantes inferiores izq./dcho. del 4-frames: diff = 0.0).
Recortes auxiliares y ampliaciones: `/workspace/specs-draft/frames-3-4-crops/` (`f3_frame.png`, `f4_frame.png` = frame recortado al borde; `*_x4/x6/x8.png` = zooms; `f4_gamma_x2.png`, `f4_arcs_x3.png`, `f4_curves_left_x6.png` = realces para ver curvas).
Leyenda: **M** = medido (bbox por umbral/perfil de borde, ±1 px local ≈ ±2 px final) · **E** = estimado (tipografía, opacidades, radios, sombras: no medibles al 100 %) · **[ilegible]** = no legible.

---
## 0. Escala 768×512 → 1440×900 (aplica a ambos frames)
| Concepto | Valor |
|---|---|
| Recorte original | 768×512 (cuadrante del 4-frames) con margen negro; **el frame dibujado** (borde 1 px ≈ rgba(255,255,255,.06)) mide: F3 x16→754, y12→389 (**739×378**); F4 x13→750, y13→390 (**738×378**). Ratio 1.955:1 |
| Origen local (0,0) | esquina sup-izq del borde del frame: F3 = (16,12) del recorte; F4 = (13,13). `f3_frame.png`/`f4_frame.png` ya están recortados a ese origen (740×379) |
| Escala horizontal | **s = 1440 / 738 ≈ 1.951 → se usa s = 1.95** (uniforme, sin deformar texto ni fotos) |
| Diferencia de proporción | 738×378 → ×1.95 = 1439×737 ≠ 1440×900 (**faltan 163 px de alto**). Se resuelve sin estirar: **nav fija arriba (0–104 px)** y **todo el contenido bajo la nav se desplaza +82 px** (se añaden ≈82 px sobre el layout original por encima del contenido y ≈81 px por debajo; el bloque NO queda centrado exacto: ver 3.5). El borde del frame del mock NO se reproduce |
| Fórmulas | `x_final = 1.95·x_local` · `y_nav = 1.95·y_local` (elementos de la nav, y_local < 50) · `y_contenido = 1.95·y_local + 82` |
| Altura de nav (E) | 104 px, fila centrada en y≈52 (centro de wordmark/links/pill en y_local≈26.5) |
| Tolerancia | ±2 px por elemento; cajas = **tinta** (ascender→baseline/descender, sin line-box) salvo que se diga lo contrario |
| Lienzo | 1440×900, fondo **#000** (muestras = 0,0,0). Sin cuadrícula ni viñeta visibles |

### Tokens (solo #000 · #030303 · #FFF · lima #C8FF45)
| Token | Uso | Fuente |
|---|---|---|
| `#000` | fondo sección, relleno play, texto sobre lima | M |
| `#030303` | relleno de filtros/search/pill nav (indistinguible de #000: 0–4/255) | E |
| `#FFF` | titulares, métricas, valores, wordmark | M (max 255) |
| `rgba(255,255,255,.7)` | links nav, etiquetas CTR/ROAS/Spend | E (max 145–228 en texto ≤8 px local, subestimado por antialias) |
| `rgba(255,255,255,.6)` | subtítulos | E (max 191–212) |
| `rgba(255,255,255,.08)` | borde filtros, bordes casi invisibles | E (pico 9–15/255) |
| `rgba(255,255,255,.12)` | borde pill «Get started», borde search, divisor search | E (pico 21–27/255) |
| `#C8FF45` | badges, CTA, borde ganador, nodo final, delta CTR, flecha pill | M (R≈200 G≈255 B≈69 en badge) |

### Tipografía global (E)
Grotesca neutra tipo Helvetica Neue / Neue Haas (la forma encaja con Helvetica Light; ancho medido con Nimbus Sans). Stack sugerido: `"Helvetica Neue", "Neue Haas Grotesk Text", Helvetica, Arial, sans-serif`; si se usa web-font, Inter/Inter Tight 300 requiere tracking algo más negativo para igualar anchos.
Patrón detectado: la altura de mayúsculas implica ~8 % más tamaño que el ancho → **tracking ≈ −0.02 em** en casi todo (excepto wordmark, con tracking positivo). Pesos: titulares/subtítulos 300; nav/filtros/CTA/badges 500; wordmark 600.

---
## FRAME 3 — Ad Library
### 3.1 Nav
| Elemento | x | y | w | h | Estilo | M/E |
|---|---|---|---|---|---|---|
| Wordmark `CATCHR` | 43 | 43 | 98 | 18 | ≈21 px / 600 / mayúsculas / tracking +0.08 em (ancho fijado a 98 px); #FFF | M caja · E fuente |
| Link `Product` | 523 | 45 | 53 | 18 | 16 px / 400 / tracking −0.02 em; rgba(255,255,255,.7) | M · E |
| Link `Ad Library` | 622 | 47 | 70 | 16 | idem | M |
| Link `Intelligence` | 739 | 47 | 74 | 16 | idem | M |
| Link `Pricing` | 858 | 45 | 47 | 18 | idem | M |
| Pill `Get started →` | 1275 | 31 | 135 | 43 | radio 999; borde 1 px rgba(255,255,255,.12); relleno #030303; sin sombra | M · E |
| ↳ label | 1297 | 47 | 68 | 12 | 14 px / 500; #FFF (se ve ligeramente verdoso por antialias, no usar tinte) | M · E |
| ↳ flecha → | 1377 | 47 | 12 | 12 | lima #C8FF45, trazo fino ~1.5 px | M |

Gaps entre links: 47–49 px (centro-a-centro irregular; bloque de links x523→905, centro 714 ≈ centro frame 720). Padding lateral: **izq 43, dcha 30** (pill termina en 1410) — asimétrico en el original; se mantiene.

### 3.2 Columna izquierda (x = 65)
| Elemento | Caja (x,y,w,h) | Texto literal | Estilo | M/E |
|---|---|---|---|---|
| Titular L1 | 66, 295, 214, 51 | `Find the` | ver abajo | M |
| Titular L2 | 64, 359, 326, 51 | `creative that` | | M |
| Titular L3 | 66, 425, 275, 51 | `moves the` | | M |
| Titular L4 | 66, 490, 193, 51 | `market.` | | M |
| Subtítulo L1 | 64, 589, 310, 21 | `Browse thousands of winning ads` | 22 px / 300 / lh 31 px / tracking −0.01 em / rgba(255,255,255,.6) | M caja · E fuente |
| Subtítulo L2 | 64, 620, 176, 18 | `— static and video.` | idem | M |
| CTA texto | 64, 696, 158, 21 | `Explore ad library` | 20 px / 500 / tracking −0.01 em / #C8FF45 | M · E |
| CTA flecha → | 234, 698, 16, 14 | `→` | lima, trazo fino; gap texto→flecha ≈ 12 px | M |

**Titular**: 4 líneas, 64 px / peso 300 / **lh 65 px (1.02)** / tracking −0.02 em / #FFF, alineado a la izquierda, ancho máx ≈ 330 px (rompe tras "the", "that", "the"). Baselines: **343, 408, 474, 538** (pitch 65). Cap-height «F» = 46 px (24 px local) · x-height ≈ 36 px. (E: tamaño 64–66.)
Baselines subtítulo: 605 y 636 (lh 31). Baseline CTA ≈ 710. Gaps verticales: baseline L4 538 → top subtítulo 589 = 51; subtítulo L2 bottom 638 → CTA top 696 = 58.
CTA sin caja/botón: solo texto + flecha (sin borde, sin relleno).

### 3.3 Filtros (fila y = 236–279, h 43, radio 4 px)
| Elemento | x | y | w | h | Contenido literal | Estilo | M/E |
|---|---|---|---|---|---|---|---|
| Select 1 | 526 | 236 | 156 | 43 | `All formats` + chevron ⌄ | borde 1 px rgba(255,255,255,.08), relleno #030303 | M |
| Select 2 | 700 | 236 | 158 | 43 | `All industries` + ⌄ | idem | M |
| Select 3 | 878 | 236 | 185 | 43 | `Top performers` + ⌄ | idem | M |
| Search | 1096 | 236 | 314 | 43 | placeholder `Search ads…` (3 puntos o elipsis, no distinguible) + icono lupa | borde 1 px rgba(255,255,255,.12) (más visible que los selects) | M |
| ↳ divisor lupa | 1357 | 236 | 1 | 43 | línea vertical rgba(255,255,255,.12) | | M |
| ↳ lupa | ≈1371–1383 | ≈250 | ≈14 | ≈14 | icono lupa, rgba(255,255,255,.5), centrado en celda 1357–1410 | | E |

Gaps entre cajas: 18, 20, 33 (select3→search) px; el grupo ocupa 526→1410 (= ancho de las 4 tarjetas). Texto de selects: x_texto = caja.x + 16 (padding izq), 16 px / 500 / tracking −0.02 em / **#FFF** (texto casi blanco, max 255), centrado vertical (y≈258); chevron (≈10 px, rgba(255,255,255,.5)) a 16 px del borde dcho. Placeholder: 15 px / 400 / rgba(255,255,255,.4) (E), x_texto = 1096+21.
Hay un trazo vertical suelto junto a «All industries» (artefacto del render, ~2 % de brillo): **no reproducir**.

### 3.4 Tarjetas (fila y = 316–665; w 207, h 349, gap ≈ 19–20; radio ≈ 4 px)
| # | x | y | w | h | Foto (B/N, escala de grises) | Media luma | Extra |
|---|---|---|---|---|---|---|---|
| 1 | 526 | 316 | 207 | 349 | mujer perfil 3/4 mirando arriba, abrigo oscuro, fondo gris claro; recorte desde hombros, cabeza en el tercio sup. | ~110 | badge «Top performer» |
| 2 | 753 | 316 | 207 | 349 | zapatilla blanca sobre pedestal claro, fondo gris claro/blanco | ~140 | — |
| 3 | 977 | 316 | 207 | 349 | figura oscura de pie bajo arco, fondo casi negro (luma 10–14 en bordes) | ~35 | botón play |
| 4 | 1203 | 316 | 207 | 349 | bolso tote negro sobre fondo gris claro | ~170 | — |

Proporción de cada foto **207:349 = 0.593 ≈ 3:5 (≈0.6)**; `object-fit: cover`. Pitch 225.6 px (x: 526 · 752 · 977 · 1203). Sin borde visible (el borde izq. de la tarjeta 3 oscura se funde con el fondo); sin sombra. Tarjetas 1-4 anchas idénticas (M).

**Badge «Top performer»** (tarjeta 1): caja x536 y324 **w117 h29** (offset +10 / +8 desde la esquina de la tarjeta), relleno #C8FF45, radio ≈ 6 px, texto `Top performer` #000, 14 px / 600, tracking −0.01 em, centrado (padding horizontal ≈ 12). (M caja · E fuente.) Hay un tinte lima tenue en la esquina sup-izq de la foto (rgba(200,255,69,.25) en ~16 px alrededor del badge; ≈ glow `0 0 16px rgba(200,255,69,.3)`) — **baja confianza**, puede ser artefacto del render.
**Botón play** (tarjeta 3): círculo x1047 y458 **66×66** (centro 1080, 491 = centro exacto de la tarjeta), relleno rgba(0,0,0,.6), borde ≈ 2 px rgba(255,255,255,.6) (E), triángulo blanco #FFF relleno x1074 y482 **16×20** (ligeramente desplazado a la dcha. para centrado óptico), esquinas del triángulo redondeadas ~2 px.
**Línea de métricas** (bajo cada tarjeta): caja y685 h12 (tinta; baseline ≈ 697), 195–197 px de ancho, **cubre prácticamente todo el ancho de la tarjeta** (x_tarjeta+4 → x+205). 14 px / 500 / tracking −0.03 em / #FFF (E; max 231–252). 3 grupos separados ≈ 8 px, centrados en la tarjeta. Gap tarjeta→métricas: 20 px (borde inferior 665 → tinta 685).
| Tarjeta | Texto literal |
|---|---|
| 1 | `3.9% CTR $1.12 CPC 5.2x ROAS` |
| 2 | `4.[8\|9 ilegible]% CTR $0.98 CPC 6.1x ROAS` |
| 3 | `3.[5\|6 ilegible]% CTR $1.20 CPC 4.7x ROAS` |
| 4 | `4.1% CTR $1.05 CPC 5.[8\|6 ilegible]x ROAS` |

### 3.5 Resumen vertical (F3, y final)
Nav 0–104 · filtros 236–279 · tarjetas 316–665 · métricas 685–697 · (columna izq.) titular 295–541 · sub 589–638 · CTA 696–717 · bajo 717: 183 px libres.

---
## FRAME 4 — Create & Test
### 4.1 Nav
Idéntica a F3 (mismas posiciones ±2 px: wordmark x43 y43; links x523/624/743/864 (≈ +1–2 px vs F3); pill x1275 y31 w135 h43). Misma tipografía y colores. (M)

### 4.2 Columna izquierda (x ≈ 55)
| Elemento | Caja (x,y,w,h) | Texto literal | Estilo | M/E |
|---|---|---|---|---|
| Titular L1 | 53, 349, 390, 72 | `Turn a signal` | 72 px / 300 / **lh 76 px** / tracking −0.02 em / #FFF | M · E |
| Titular L2 | 58, 425, 392, 57 | `into a winner.` | idem | M |
| Sub L1 | 55, 530, 369, 23 | `Generate variations, test concepts` | 25 px / 300 / lh 35 / rgba(255,255,255,.6) | M · E |
| Sub L2 | 55, 566, 308, 23 | `and find what performs best.` | idem | M |
| CTA | 55, 673, 109, 21 | `Start testing` | 20 px / 500 / #C8FF45 | M · E |
| CTA flecha | 176, 677, 18, 14 | `→` | lima | M |

Baselines titular: **404 y 480**; cap-height «T» ≈ 54 px; x-height ≈ 41 px. Baselines sub ≈ 547 y 582.
Quirk del original: en sub L1 las palabras `test concepts` salen **más blancas (≈ .9)** que el resto (≈ .6, L2 max 212). Probable artefacto; recomendado: todo rgba(255,255,255,.6). Marcar para decisión de k.

### 4.3 Variantes (3 miniaturas, columna x 591–675)
| # | x | y | w | h | Centro y | Notas |
|---|---|---|---|---|---|---|
| V1 | 591 | 304 | 84 | 100 | 354 (curva parte de 355, ±2) | retrato B/N busto, cabeza arriba, fondo gris claro (luma ~80) |
| V2 | 591 | 445 | 84 | 100 | 495 (recta en 493, ±2) | idem, recorte distinto |
| V3 | 591 | 585 | 84 | 100 | 635 | idem, recorte distinto |

Proporción 43:51 ≈ **0.84 (≈5:6)**; pitch vertical 140.4 px, gap 41 px; radio ≈ 6 px (E). Borde: ninguno medible. Halo: `box-shadow: 0 0 24px rgba(255,255,255,.08)` (E; ~3 % de brillo en 8 px alrededor). Mismo modelo que el ganador (misma persona, recortes distintos). M caja.

### 4.4 Ganador
| Elemento | x | y | w | h | Estilo | M/E |
|---|---|---|---|---|---|---|
| Caja ganador | 805 | 283 | 341 | 421 | ratio 175:216 = 0.81 (≈4:5); radio ≈ 6 px; borde **2 px #C8FF45** (efectivo ~.7 de opacidad en el render ⇒ aceptar `rgba(200,255,69,.8)`); foto B/N retrato mujer mirando arriba, abrigo oscuro, fondo gris (luma 65→120 degradado) | M · E |
| Glow | — | — | — | — | `0 0 32px rgba(200,255,69,.08)` apenas perceptible (valores 4–6/255 fuera del borde) | E, baja confianza |
| Badge `Winner` | 819 | 298 | 96 | 35 | offset +14/+16 del borde; relleno #C8FF45; radio ≈ 6 px | M |
| ↳ punto | 833 | 310 | 12 | 12 | círculo #000 (⌀ ≈ 11 px), a 14 px del borde izq. del badge | M |
| ↳ texto `Winner` | 848 | 304 | 51 | 21 | #000, 15 px / 600; gap punto→texto ≈ 3–4 px, padding dcho. ≈ 16 px | M · E |

Centro y del ganador = 493 ≈ centro de V2 (495).

### 4.5 Curvas (SVG overlay 1440×900, mismas coordenadas finales)
Origen en el borde dcho. de cada variante x = 675 → borde izq. del ganador x = 803–805. Todas con `fill:none; stroke-linecap:round`.
| Path | Definición `d` | Grosor | Color | M/E |
|---|---|---|---|---|
| V1 → ganador (hebra A, más alta) | `M675,355 C741,355 741,458 803,458` | 1.5 px | rgba(255,255,255,.27) | M puntos (extremos y 5 muestras), E control |
| V1 → ganador (hebra B) | `M675,355 C741,355 741,482 803,482` | 1.5 px | rgba(255,255,255,.27) | idem |
| V2 → ganador (recta) | `M675,493 L805,493` | 1.5 px | gradiente horizontal rgba(255,255,255,.10) → .20 | M |
| V3 → ganador (hebra A) | `M675,634 C741,634 741,501 803,501` | 1.5 px | rgba(255,255,255,.27) | M/E |
| V3 → ganador (hebra B) | `M675,634 C741,634 741,527 803,527` | 1.5 px | rgba(255,255,255,.27) | M/E |

Puntos finales medidos en el ganador (y final): 458, 482, 493, 501, 527 (y_local 193, 205, 211, 215, 228). Las hebras A y B de cada variante parten juntas y se separan a partir de x≈770 (doble línea casi superpuesta; en el original existe además una rama muy tenue (<.05) desde el borde inferior de V1 y V3 hacia el mismo destino — **ignorar**). Pico de brillo de línea ≈ 60–68/255 sobre 1 px local ⇒ ≈ .27 de opacidad a 1.5–2 px final.
Arcos ambientales (muy tenues, **baja confianza**, E). Decisión de conversión: los puntos con y_local ≥ 50 usan `1.95·y+82`; los extremos que en el original caen en filas de nav (y_local 10–37) usan `1.95·y` para que lleguen a la altura de la pill (la curva queda más estirada que el original): 
| Path | `d` | Opacidad |
|---|---|---|
| Arco izq-arriba hacia el borde sup. del ganador | `M585,219 C741,170 936,189 1061,279` (termina oculto tras el ganador) | rgba(255,255,255,.10) |
| Arco ascendente dcha. 1 | `M1086,277 C1150,230 1200,110 1277,22` (arranca en el ganador con la fórmula de contenido; el tramo y_local<50 usa la fórmula de nav ⇒ acaba junto a la pill, a la izq. de x1275) | rgba(255,255,255,.12) |
| Arco ascendente dcha. 2 | `M1104,277 C1230,250 1380,140 1440,66` (sale por el borde dcho. a y≈66, nivel de la pill; misma regla nav/contenido) | rgba(255,255,255,.12) |
| Conectores ganador → métricas | 2 trazos cortos casi invisibles: `M1146,493 L1193,493` y ≈`M1146,350 L1195,380` | rgba(255,255,255,.08) |

### 4.6 Métricas (columna x = 1205, alineada a la izquierda; gap desde ganador 59 px)
| Bloque | Elemento | Caja (x,y,w,h) | Texto literal | Estilo | M/E |
|---|---|---|---|---|---|
| CTR | etiqueta | 1205, 316, 35, 14 | `CTR` | 18 px / 400 / rgba(255,255,255,.7) | M · E |
| | valor | 1205, 349, 74, 27 | `4.8%` | ≈34–36 px / 300–400 / tracking −0.04 em / #FFF (cifras 26 px de alto; ancho 74 px) | M · E (baja) |
| | delta | 1205, 390, 84, 16 | `↑ +12.4%` | 19 px / 500 / **#C8FF45** | M · E |
| ROAS | etiqueta | 1205, 458, 47, 16 | `ROAS` | idem | M |
| | valor | 1205, 492, 53, 27 | `6.1x` | idem | M |
| | delta | 1205, 532, 82, 18 | `↑ +14.7%` | 19 px / 500 / **#FFF** (no lima) | M |
| Spend | etiqueta | 1205, 599, 51, 18 | `Spend` | idem | M |
| | valor | 1205, 632, 94, 29 | `$12.4k` | idem | M |

Spend **no tiene delta**. Pitch entre bloques 141 px (CTR 316 → ROAS 458 → Spend 599); etiqueta→valor 33 px, valor→delta 41 px (top a top). La flecha `↑` es una flecha fina (trazo ~1.5 px), mismo color que el texto. Anchos de cifras: «6.1x» y «$12.4k» sugieren un `1` estrecho (fuente proporcional, no tabular).

### 4.7 Timeline inferior (y = 761)
| Elemento | Centro x | Centro y | Tamaño | Estilo | M/E |
|---|---|---|---|---|---|
| Línea base | 598 → 1288 | 761 | 2 px | rgba(255,255,255,.11) hasta x≈1160; **gradiente a lima** de x 1160 (0) a 1280 (≈.65, #C8FF45) | M · E |
| Nodo 1 | 598 | 761 | ⌀ 16 | anillo 2 px rgba(255,255,255,.55), interior #000 | M · E |
| Nodo 2 | 842 | 761 | ⌀ 14–16 | idem | M |
| Nodo 3 | 1072 | 761 | ⌀ 16 | idem | M |
| Nodo 4 (último) | 1288 | 761 | ⌀ 16 | **relleno #C8FF45** (sin anillo), glow `0 0 20px rgba(200,255,69,.5)` (halo visible ≈ 20 px) | M · E |

Separación entre nodos: 244, 230, 216 px (**decrece**, medida real, no uniforme). No hay **labels** visibles en los nodos [sin texto]. Extremo izq. de la línea alineado con el borde izq. de las variantes (591–598); extremo dcho. ≈ borde dcho. de la columna de métricas (~1290).

### 4.8 Resumen vertical (F4, y final)
Nav 0–104 · ganador 283–704 · variantes 304–684 · métricas 316–661 · timeline 761 · titular 349–482 · sub 530–589 · CTA 673–694.

---
## Dudas / baja confianza
1. **Tipografías y tracking**: tamaños derivados de ancho (Nimbus Sans) + altura de mayúsculas; font real desconocida. Los valores de métricas (4.8 %, 6.1x, $12.4k) son los menos fiables (ancho ↔ alto no cuadran).
2. **Opacidades y bordes** (.06–.12): estimados de picos de 9–27/255 en líneas de ~1 px local.
3. **Curvas**: puntos de inicio/fin de las 5 hebras medidos; control points estimados; arcos ambientales y conectores a métricas casi invisibles (<.12) con extremos y controles estimados; los extremos de los arcos que llegan a la zona de nav se convirtieron con la fórmula de nav (estiramiento extra).
4. **Asimetría de márgenes** nav/contenido (izq 43, dcha 30) tal como en el original; confirmar si k la quiere simétrica.
5. **Estiramiento vertical**: el +82 px de desplazamiento es decisión mía (F3 queda con 132 px entre nav y filtros y 183 px libres bajo el CTA); alternativa: min-height 900 con contenido centrado en flex (resultado similar, no idéntico).
6. Dígitos de métricas F3 marcados `[x|y ilegible]` (blur). Glow lima del badge «Top performer» y glow del ganador pueden ser artefactos del render.
7. `Search ads…`: puntos suspensivos vs «…» no distinguibles. `test concepts` más blanco que el resto del subtítulo F4 (ver 4.2).
