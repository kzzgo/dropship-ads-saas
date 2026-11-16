# 22 — Fotos sin marca, avatares y código muerto (alcance reducido)

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`, PR #47 (https://github.com/kzzgo/dropship-ads-saas/pull/47), sobre el HEAD actual de esa rama (esperado: `e36db4b20ee27bd00361b9ae5c58e45760a82907`, o el que esté en `origin/feat/ui-amicro`; si avanzó, `git pull --ff-only`). Es una sesión de continuación, de **alcance reducido**.

**No rediseñes la landing.** k va a cambiar la dirección visual en una fase posterior (cinematográfica). Esta sesión solo limpia fotos, créditos y código muerto. No toques el layout, el copy ni la esfera, salvo lo imprescindible para cambiar un `src` de imagen o un crédito. **No hagas una pasada de fidelidad visual contra la referencia v2** (ni Playwright de comparación con v2).

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). No mergees el PR ni `#35`. Sin force-push, sin vídeo, sin imprimir tokens. No toques `BRAND_NAME`, `apps/web/src/lib/brand.ts`, `apps/web/public/brand/`, `favicon.svg` ni `pulse-mark-mono.svg`. No edites `brand.ts`. No toques el año fijo del footer. **NO toques «thousands» ni «Start for free»**: están pendientes de que k decida (en esta sesión se quedan como están).

`git fetch`. Confirma que estás en `feat/ui-amicro`. Si `origin/main` avanzó y el merge es limpio, `git merge origin/main`.

## 1) Zapatilla y tote sin marca

- Sustituye `apps/web/public/landing/ad-sneaker.webp` por una **zapatilla blanca SIN marca visible** (ni logo ni texto), de Unsplash o Pexels con licencia libre, en blanco y negro, en webp, con el **mismo encuadre que la referencia v2 / el uso actual** (zapatilla blanca sobre fondo claro, foto vertical para la tarjeta).
- Si la tote (`ad-tote.webp`) tiene una etiqueta de marca legible, cámbiala también por una **tote negra lisa**, mismas condiciones (licencia libre, B/N, webp, encuadre similar).

Comprueba la licencia de cada foto **en su página** (no la des por hecha). Unsplash a menudo bloquea curl con un challenge de navegador; prueba User-Agent de navegador, la página de Pexels, o deja constancia si no puedes abrir la página. No inventes créditos. Procesa a B/N y webp (sharp u otro one-off; no hace falta dejar un pipeline). Actualiza `apps/web/public/landing/CREDITS.md` (autor, URL de la foto, licencia tal cual figura). Usa `next/image`. Conserva los nombres de fichero (`ad-sneaker.webp`, `ad-tote.webp`) si puedes, para no tocar más markup del necesario.

## 2) Avatares: siguen siendo FOTO; avatar-3 distinto y menos reconocibles

k pidió avatares con foto: **no los sustituyas por iniciales ni placeholders**.

- `avatar-3.webp` **no puede ser la misma persona** que `create-hoodie.webp` (hoy ambos salen de la foto de Robbie Down). Cámbialo por otra foto.
- Los **tres** avatares deben ser lo menos reconocibles posible: de perfil, de espaldas o con poca luz, como en la referencia de competidores. Blanco y negro, webp, licencia libre comprobada, créditos en `CREDITS.md`.
- **No cambies los nombres ni las cifras** (Nova Studio, Zenith Co, Aurum, revenues, %).

## 3) Recomprimir `create-hoodie.webp`

Se muestra a unos 310 px de ancho: que sirva a 2×, unos **640 px de ancho**, calidad **70–75**. No hace falta cambiar el recorte ni la foto (salvo que el recompreso lo exija). Actualiza el crédito solo si cambia el origen.

## 4) Código muerto de Amicro

Con `rg` (en `apps/web`, excluyendo el propio fichero y `node_modules` / `.next`), comprueba si alguien importa `apps/web/src/components/amicro/mono-charts.tsx` o `morph-loader.tsx`. Si nadie los importa, **bórralos** y quítalos de `THIRD_PARTY_NOTICES.md` (lista de piezas, rutas de origen y menciones de adaptación). No borres otros componentes Amicro.

## Verificación y entrega

En `apps/web`, igual que CI:

```bash
npx tsc --noEmit
npx vitest run
npm run lint   # baseline aceptada: 4 errores y 8 warnings; no la empeores
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co \
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key \
NEXT_PUBLIC_APP_URL=http://localhost:3000 \
NEXT_PUBLIC_USE_MOCKS=true \
npm run build
```

Commits pequeños. `git push` normal a `origin feat/ui-amicro` (sin force). Actualiza el cuerpo del PR #47 con `gh pr edit` (fotos nuevas con autor/URL/licencia, avatares, código muerto, verificación; **sin incrustar capturas**). No mergees. No rediseñes secciones.

Al final resume: SHA de HEAD, fotos nuevas con autor, URL y licencia, ficheros borrados, y el resultado de tsc/vitest/lint/build.
