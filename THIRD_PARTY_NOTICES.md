# Third-party notices

## Amicro (micro-transitions)

Componentes en `apps/web/src/components/amicro/` (`ios-spinner`, `magnetic-button`,
`mono-charts`, `morph-loader`, `pulse-dots`, `skeleton`, `text-reveal`, `tilt-card`) adaptados de Amicro.
Origen por pieza (rutas en el commit fijado): `mono-charts` ← `src/components/mono-charts/MonoRounded{Area,Sparkline,Bar}Chart.tsx`;
`morph-loader` ← `registry/ui/loading/morph-loader.tsx`; `text-reveal` ← `registry/ui/text/text-reveal.tsx`;
el resto, del registry `@amicro` con el mismo nombre.

- Repositorio: https://github.com/Subhan-code/Amicro--Micro-transitions-
- Commit de origen (`main` al instalar): `73a6d5c2b28b30ad6f6d98550bb6175cbf51132b`
- Instalados vía el registry shadcn `@amicro` (`apps/web/components.json`, `registries["@amicro"]`:
  `https://amicro.vercel.app/r/{name}.json`). El registry no publica versiones; la referencia
  de origen es el commit indicado arriba.

Varios componentes están modificados respecto al original (p. ej. `pulse-dots` en CSS puro,
`magnetic-button` como función imperativa, `tilt-card` sin estilos de stock y con `m`, `mono-charts` reducido al trazado, `text-reveal` con blur y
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

## Fotografías de la landing (Unsplash)

Las fotos de `apps/web/public/landing/` proceden de Unsplash (Unsplash License). Autor, URL y licencia de cada una
en `apps/web/public/landing/CREDITS.md`.
