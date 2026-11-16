# Hero — especificación técnica (viewport 1440×900)

Fuente: `catchr-landing-ref-v2.png` (1024×1536, escalada ×1,406 a 1440 de ancho). Medidas en px a 1440×900; "y" absoluta desde el borde superior de la página.

## Marco y alturas
- Nav (dentro del bloque hero visual): centro vertical y=48 → altura 96 px (`md:h-24`), sticky.
- Hero completo (nav + contenido): 675 px, con borde inferior `rgba(255,255,255,.2)` a y=675. Contenido (sin nav): 579 px.
- Intelligence asoma desde y=675: dashboard arranca en y≈724 (≈50 px bajo el separador); etiqueta INTELLIGENCE en y≈771 (centrada verticalmente con la rejilla). Quedan 225 px visibles de la siguiente sección.
- Margen lateral 56 px (frame del layout: 57,6 px).

## Nav
- Logo CATCHR: x=56, ancho ≈110, ~22 px, peso 400, tracking ≈ .14em, versales.
- Links (14 px, #929292), centrados en x≈717: Product 559, Ad Library 639, Intelligence 731, Pricing 833–875; gap ≈ 30.
- Botón «Get started →»: x 1261–1385 (124×38), y 29–67, borde `rgba(255,255,255,.25)`, radio ≈ 6, texto 14 px, sin relleno.

## Titular
- «Find what sells. / Make it yours.», x=56. Ancho línea 1 ≈ 606 px → font ≈ 95 px, peso 400, tracking −.045em, line-height 88 px (≈ .93). Cap-top línea 1 y≈197; baseline 1 y≈267, baseline 2 y≈353.
- Color #F5F5F5.

## Texto de apoyo
- «Discover winning ads, track stores / and launch creative tests.» (salto de línea fijo). 23 px / 30 px, peso 300, #929292, ancho línea 1 ≈ 352. Baselines y≈412 y 442. Hueco titular→texto ≈ 26 px.

## CTAs
- y 489–537 (alto 48), gap 21 px.
- «Start for free →»: x 56–213 (157), fondo #C8FF45, texto #080808 16 px medio, radio ≈ 6.
- «Watch demo ▷»: x 234–393 (159), borde 1 px `rgba(255,255,255,.12–.25)`, texto #F5F5F5, radio ≈ 6.

## Scroll to explore
- Círculo 24 px con flecha ↓ en centro (67, 628), borde blanco ~30 %; texto 13 px #929292 en x=91. Centro a 47 px del borde inferior del hero.

## Esfera
- Centro (1022, 343) → 71 % del ancho / 247 px bajo la parte superior del contenido; radio ≈ 250 (diámetro 500, y 94–593), margen derecho libre ≈ 168 px (no se corta).
- Wireframe fino, casi científico: filamentos blancos/gris de baja opacidad (≈ .04–.35), haz de círculos máximos convergentes en el foco central, limbo blanco fino con destellos puntuales.
- Lima (#C8FF45) SOLO en un radio ≈ .16 R alrededor del foco central: destello horizontal estrecho (lente), punto blanco en el centro. Sin glow general.
- Retícula tenue: línea horizontal (y=343, desde x≈610) y vertical (x=1022), blanco ~5–7 %. Reflejo/suelo: elipse blanca ~3–4 % bajo la esfera (y≈ 540–650).
- Rotación lenta, parallax suave y pulso del foco solo en la animación (la fase de animación mantiene la pose estática igual).
