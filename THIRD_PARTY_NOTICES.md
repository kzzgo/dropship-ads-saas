# Third-party notices

## Amicro (micro-transitions)

Componentes en `apps/web/src/components/amicro/` (`ios-spinner`, `magnetic-button`,
`pulse-dots`, `skeleton`, `text-reveal`, `tilt-card`) adaptados de Amicro.
Origen por pieza (rutas en el commit fijado): `text-reveal` ← `registry/ui/text/text-reveal.tsx`;
el resto, del registry `@amicro` con el mismo nombre.

- Repositorio: https://github.com/Subhan-code/Amicro--Micro-transitions-
- Commit de origen (`main` al instalar): `73a6d5c2b28b30ad6f6d98550bb6175cbf51132b`
- Instalados vía el registry shadcn `@amicro` (`apps/web/components.json`, `registries["@amicro"]`:
  `https://amicro.vercel.app/r/{name}.json`). El registry no publica versiones; la referencia
  de origen es el commit indicado arriba.

Varios componentes están modificados respecto al original (p. ej. `pulse-dots` en CSS puro,
`magnetic-button` como función imperativa, `tilt-card` sin estilos de stock y con `m`, `text-reveal` con blur y
texto accesible en `sr-only`).

### Licencia (MIT)

```
MIT License

Copyright (c) 2026 SYED  SUBHAN UDDIN

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Inter Tight (landing)

- Archivos: `apps/web/src/fonts/InterTight-{300,400,500,600}.woff2` (subconjunto latino) y `apps/web/src/fonts/OFL.txt`.
- Copyright © 2020 The Inter Project Authors (https://github.com/rsms/inter). Inter Tight forma parte de ese proyecto.
- Licencia: **SIL Open Font License 1.1**. Texto completo en `apps/web/src/fonts/OFL.txt` y en https://openfontlicense.org.
- El software de la fuente no se vende por separado. Los documentos compuestos con ella no quedan sujetos a la OFL.

## Fotografías de la landing

Las fotos de anuncio de `apps/web/public/landing/` (abrigo, zapatilla, arco, tote y variantes de Create & Test) son de **Pexels** (Licencia Pexels, https://www.pexels.com/license/). Los tres avatares de competidores (`avatar-1.webp`, `avatar-2.webp`, `avatar-3.webp`) son de **Unsplash** (Unsplash License). Autor, URL y licencia de cada archivo usado están en `apps/web/public/landing/CREDITS.md`.

## GSAP (motion de la landing)

- Paquete `gsap` **3.15.1** (se usa el core y `ScrollTrigger`; no se instala ningún plugin de pago de Club GSAP).
- Licencia: **GSAP Standard "No Charge" License** (Webflow). **No es MIT.** Texto oficial: https://gsap.com/standard-license
- Resumen fiel de la licencia vigente en esa página: concede una licencia no exclusiva y mundial para usar,
  reproducir, mostrar e implementar los productos GSAP en cualquier sitio web, aplicación o interfaz digital para
  los «Permitted Uses». Quedan prohibidos (a) usarlos en herramientas que permitan construir animaciones visuales
  sin código y compitan con las capacidades de Webflow, (b) la ingeniería inversa para crear productos competidores
  y (c) quitar avisos de propiedad o marca. Sin garantías («use at your own risk»). Los derechos de propiedad
  intelectual siguen siendo de Webflow/GreenSock.
- **Aviso para revisión**: el «Plain English Summary» de esa misma página aún dice que, si se cobra a los usuarios
  finales, conviene una membresía «Business» de Club GSAP (https://gsap.com/pricing/). El cuerpo legal citado arriba
  no contiene esa condición. Catchr cobrará suscripción: confirmar con quien lleve lo legal antes de producción.

## Lenis (smooth scroll de la landing)

- Paquete `lenis` **1.3.27**, https://github.com/darkroomengineering/lenis
- Licencia: **MIT**, «Copyright (c) 2024 darkroom.engineering» (texto estándar MIT: permiso para usar, copiar,
  modificar, fusionar, publicar, distribuir, sublicenciar y vender copias, sujeto a conservar este aviso;
  software «tal cual», sin garantía). Texto completo en `node_modules/lenis/LICENSE`.
