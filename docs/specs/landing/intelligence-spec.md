# Intelligence — especificación técnica (viewport 1440×900)

Fuente: `catchr-landing-ref-v2.png` (1024×1536, escalada ×1,406 a 1440). Medidas en px a 1440 de ancho. "y" relativa al separador superior de la sección (y=0 ≡ página y=675, ver `hero-spec.md`). Todo el contenido es de demostración y se marca «Example data».

## Sección
- Separador superior 1 px (`rgba(255,255,255,.2)`) en y=0; separador inferior en y≈507 → altura 507 px.
- Dashboard: y 49–455 (406 px). Con el hero a 675 px, el dashboard arranca en página y=724 y la etiqueta INTELLIGENCE queda en y≈771; asoman 225 px de sección bajo el hero. Padding inferior ≈ 52.
- Frame lateral 57,6 px (`--ws-frame`); dashboard x 548–1384 (836 px = 63,1 % del frame); columna de texto x 57,6 → ~440.

## Texto (columna izquierda)
- Etiqueta INTELLIGENCE: 12 px, tracking .22em, versales, #929292, centro y=96.
- Titular «Your market. / In focus.»: ≈74 px, peso 300, tracking −.045em, interlineado 70 px (.945). Centros de línea y≈155 y 225; ancho línea 1 ≈ 377 px (x 60–437).
- Párrafo: 20 px / 27 px, peso 300, #929292, 3 líneas: «Track your store's performance, / monitor competitors and spot trends / before they peak.» (centros y 297, 324, 351; ancho máx. ≈ 345).
- Enlace «Explore intelligence →»: 16 px, #C8FF45, centro y=405 (≈ 40 px bajo el párrafo), gap texto→flecha ≈ 12.

## Dashboard (836 × 406)
- Contenedor: radio 8, borde `rgba(255,255,255,.10)`, fondo #0e0e0e, padding 15 px.
- Cabecera (y 63–94, alto 31): selector «Last 30 days ⌄» x 567–690 (123 px), radio 6, borde 1 px, fondo #0c0c0c, 13 px. A la derecha tabs de texto 13 px: «• Your store» (lima, punto 4 px), «Competitors», «Industry» (#929292), gap ≈ 27; el último termina en x=1356 (28 px del borde).
- Fila de paneles (y 106–306, alto 200, gap 9, radio 8, borde `rgba(255,255,255,.08)`, fondo #090909): Total Revenue 401 px (x 563–964), Top Competitors 394 px (x 973–1367).
- Línea divisoria a y=310 a todo el ancho del dashboard.

### Total Revenue
- Etiqueta 12 px #929292, x=581, centro y=134. Cifra «$482,930» 30 px peso 300, centro y=172, ancho ≈135. Variación «↑ +12.4%» 12,5 px lima, x=733, centro y=174.
- Gráfica x 581–944 (363 px), y 190–288 (98 px) y rellena todo el espacio: sin ejes ni etiquetas, rejilla vertical tenue (≈ 13 líneas, blanco 5 %), línea lima 1,5 px de (581,285) a (940,193), degradado lima 18 % → 0 bajo la línea, punto final lima Ø 9 px en el último dato.

### Top Competitors
- Título 14 px #F5F5F5 peso 500, x=992 (padding 19), centro y=135.
- 3 filas (centros y 179, 225, 270; paso 45,5; divisorias 1 px entre filas). Columnas desde el borde izq. del panel: rango en +22 (13 px #929292), avatar cuadrado 32 px (radio 4, gris, retrato monocromo) en +60, nombre en +107 (13 px), facturación alineada a la derecha en +295 (13 px), «↑ +8.1%» lima 12 px alineado a la derecha en +377.
- Filas: Nova Studio $1.2M +8.1 %, Zenith Co $980K +6.3 %, Aurum $910K +4.7 %.

### Key Metrics
- Etiqueta «Key Metrics» 14 px #F5F5F5 peso 500, x=570, centro y=339; a la derecha el rótulo «Example data» (en el lugar del guion de la referencia).
- Cards y 359–436 (77 px), gap 9, radio 6, borde `rgba(255,255,255,.08)`, fondo #0d0e0d, x: 568–776, 785–994, 1003–1211 (208 px) y 1220–1365 (145 px; barras).
- Contenido: valor 22 px peso 300 (centro y=387, x +15), etiqueta «CTR» 12 px #929292 + delta lima 12 px («↑ +0.2%», «↓ -3.7%», «↑ +11.9%») centro y=413.
- Tarjeta 4: 10 barras lima de 5–6 px, gap ≈ 5,5, alturas crecientes con ruido (la última ≈ 41 px), zona x 1237–1349, y 377–418; opacidad 55 % → 100 %.
