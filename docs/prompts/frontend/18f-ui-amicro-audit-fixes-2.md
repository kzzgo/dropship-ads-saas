# 18f — Segunda ronda de correcciones del auditor en #47 (bundle, legal, a11y, esfera)

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`, PR #47 (https://github.com/kzzgo/dropship-ads-saas/pull/47), sobre el HEAD actual de esa rama (esperado: `208228028a6e57e2881f4bdd51ea725a228cf5df`, o el que esté en `origin/feat/ui-amicro`). Es una sesión de continuación, de alcance acotado: no partas de main ni de `feat/landing-v4`, no rediseñes la landing, no toques el pricing 49/499 USD.

**No toques el layout del hero ni de Intelligence más allá de lo pedido en esta sesión** (el copy del punto 5 y los botones `aria-pressed` del punto 8; la esfera, solo el rendimiento del punto 6, manteniendo el aspecto). Una fase posterior rehará el hero con fidelidad visual estricta a una referencia: no te adelantes.

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). No mergees el PR ni `#35`. Sin force-push, sin capturas, sin vídeo, sin imprimir tokens. No toques `BRAND_NAME`, `apps/web/src/lib/brand.ts`, `apps/web/public/brand/`, `favicon.svg` ni `pulse-mark-mono.svg`. **No edites `brand.ts`.** No vuelven el FAQ ni el marquee. **No toques el año fijo (2026) del footer.**

`git fetch`. Confirma que estás en `feat/ui-amicro`. Si `origin/feat/ui-amicro` avanzó, `git pull --ff-only`. Si `origin/main` avanzó y el merge es limpio, `git merge origin/main`.

## 0) Bundle ANTES de cambiar código, y contra `origin/main`

Mide First Load JS / Size **con el mismo método** en ambos lados: el fichero `.next/diagnostics/route-bundle-stats.json` (Next no imprime siempre la tabla First Load JS). En `apps/web`, el build de CI:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co \
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key \
NEXT_PUBLIC_APP_URL=http://localhost:3000 \
NEXT_PUBLIC_USE_MOCKS=true \
npm run build
```

Guarda las cifras de al menos `/`, `/login` y `/ads` (uncompressed y gzip) del HEAD actual. Para comparar con `origin/main`, no ensucies esta worktree: usa un worktree o checkout temporal **fuera** de `/workspace/saas-ui` y **fuera** de los worktrees prohibidos (por ejemplo `/tmp/saas-main-bundle`), haz el mismo build allí y lee el mismo JSON. Hoy las rutas de la app van **~+51,6 KB gzip** respecto a main; confirma o corrige esa cifra con la medición real. No hace falta un commit con estos builds.

## 1) Bundle: no importar `motion/react` completo en skeleton, spinner ni tilt-card

Hoy, en `apps/web/src/components/amicro/`:

- `skeleton.tsx` importa `motion` desde `motion/react`.
- `ios-spinner.tsx` importa `motion` desde `motion/react`.
- `tilt-card.tsx` importa `useMotionTemplate`, `useMotionValue`, `useSpring`, `useTransform` desde `motion/react` (además de `motion/react-m`).

Pasa **skeleton** e **ios-spinner** a **CSS puro** (keyframes, `currentColor` si aplica, respeto de `prefers-reduced-motion`). Quita el import de `motion` y el `"use client"` si ya no hace falta.

Pasa **tilt-card** a `LazyMotion` + `m.*` con `domAnimation` (o a CSS si se puede sin perder el tilt). El objetivo es que el tree de `/ads` y el resto de rutas de la app **no arrastren el bundle completo de `motion/react`**. Conserva la API actual, el apagado con reduced-motion / puntero no fino / `disabled`, y que con tilt off no se monten springs ni `motion.article` (sigue renderizando un elemento plano, como en 18c).

Tras los cambios, vuelve a medir con el mismo JSON las mismas rutas y anota antes / después / vs `origin/main`. Objetivo: que `/ads` y las rutas de la app vuelvan a estar **cerca de main**. Si alguna ruta sigue lejos, explícalo en el PR (qué chunk queda y por qué).

## 2) Enlaces legales en el login

En `apps/web/src/components/auth/login-form.tsx` (hoy ~líneas 253 y 258) hay `href="#"`. Cámbialos a las rutas reales: **Términos → `/terms`**, **Privacidad → `/privacy`**. Puedes usar `Link` de Next. Quita los comentarios `INTEGRATION(legal)` si ya no aplican.

## 3) Quitar el email placeholder de las vistas

`BRAND_SUPPORT_EMAIL` es el placeholder `soporte@example.com`. **No edites `brand.ts`.** Elimina solo su **uso** en el footer (`components/marketing/site-footer.tsx`) y en las páginas legales (`components/marketing/legal-page.tsx` y lo que cuelgue de `/privacy` y `/terms`): no muestres el mailto ni el correo hasta tener el real. El footer se queda con `© 2026 {BRAND_NAME}` y los enlaces Privacy / Terms (el año fijo no se toca). En el holding legal, deja el título y la frase de que el texto se publicará ahí, sin email.

## 4) `noindex` mientras las páginas sean provisionales

`/privacy` y `/terms` deben llevar `robots: { index: false, follow: true }` (o el equivalente de Metadata de Next) mientras sean holdings. En el cuerpo del PR, deja **claro que la app aún no está lista para el listing de la app pública de Shopify**, y que publicar textos legales reales, quitar el `noindex` y poner el email real de soporte en `BRAND_SUPPORT_EMAIL` es bloqueante antes de producción y antes de ese listing (ítem añadido en `docs/DEPLOY-CHECKLIST.md` en main; no hace falta editar ese doc en esta rama).

## 5) Copy: quitar «thousands»

En `apps/web/src/app/(marketing)/page.tsx` (hoy ~línea 61, body de Ad Library): «Browse thousands of winning ads — static and video — and filter by performance, format or industry.» Quita «thousands». Ejemplo aceptado: «Browse winning ads — static and video — and filter by performance, format or industry.» Conserva el resto del copy del brief. No reescribas otros textos.

## 6) Esfera: rendimiento, mismo aspecto

En `apps/web/src/components/marketing/filament-sphere.tsx` (el bucle de pintado, hoy ~líneas 138–166):

- Reutiliza buffers: no crees arrays ni strings (p. ej. `rgba(...)` o tuplas nuevas) dentro del bucle de cada frame.
- Baja el número de puntos si hace falta para mantener el presupuesto.
- Limita a unos **30–45 fps**.
- **Mantén el aspecto** visual actual (esta sesión no es un rediseño de la esfera). Respeta `prefers-reduced-motion` (frame estático, como ahora).

## 7) Cover flow: a11y y hit targets

En `apps/web/src/components/amicro/card-cover-flow.tsx`:

- Las slides (hoy ~líneas 70–71, el `m.div` de cada item) deben llevar `aria-roledescription="slide"` (y el rol/etiqueta que ya tengan). El contenedor del carrusel, `aria-roledescription="carousel"` (y un `aria-label` adecuado si no lo tiene).
- Focus-visible **lima** en los botones prev/next y en los puntos (hoy ~líneas 84–113): anillo o indicador `var(--lime)` / `#C8FF45` en `:focus-visible`, sin romper el estilo en reposo.
- Los puntos de paginación: el punto visual puede seguir siendo pequeño, pero el área táctil / hit target de cada control debe ser de **al menos 24×24 px** (padding, `min-w`/`min-h`, o un pseudo-elemento).

## 8) Intelligence: `aria-pressed` en lugar de tablist incompleto

En `apps/web/src/components/marketing/intelligence.tsx` (hoy ~líneas 48–54): el `role="tablist"` de Scope está incompleto (no hay `tabpanel` ni teclado de tabs). Sustitúyelo por **botones con `aria-pressed`**. No cambies el layout ni el aspecto de Intelligence más allá de lo necesario para esa corrección de a11y. Los rangos de tiempo de al lado, si también son un grupo de selección, que sean coherentes (p. ej. `aria-pressed` también).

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

Commits pequeños. `git push` normal a `origin feat/ui-amicro` (sin force). Actualiza el cuerpo del PR #47 con `gh pr edit 47 --body …` (no abras otro PR): tabla de First Load JS **antes / después / vs `origin/main`** de `/`, `/login` y `/ads` (uncompressed y gzip, sacada de `route-bundle-stats.json`), enlaces del login, retirada del email placeholder, `noindex`, aviso de que la app no está lista para el listing de Shopify, copy sin «thousands», esfera, a11y, tsc/vitest/lint/build, y lo que quede fuera. No mergees.

Al final resume: SHA de HEAD, URL del PR, resultados de verificación, y la tabla de bundle contra main.
