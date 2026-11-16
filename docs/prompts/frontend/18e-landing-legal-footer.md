# 18e — Footer mínimo con Privacy y Terms en la landing

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`, PR #47 (https://github.com/kzzgo/dropship-ads-saas/pull/47), sobre el HEAD actual de esa rama. Es una sesión de continuación, de alcance pequeño: no partas de main ni de `feat/landing-v4`, no rediseñes la landing, no toques el pricing 49/499 USD (está confirmado; la línea de precios del CTA final se queda).

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). No mergees el PR ni `#35`. Sin force-push, sin capturas, sin vídeo, sin imprimir tokens. No toques `BRAND_NAME`, `apps/web/src/lib/brand.ts`, `apps/web/public/brand/`, `favicon.svg` ni `pulse-mark-mono.svg`. No vuelven el FAQ ni el marquee.

`git fetch`. Confirma que estás en `feat/ui-amicro`. Si `origin/feat/ui-amicro` avanzó, `git pull --ff-only`. Si `origin/main` avanzó y el merge es limpio, `git merge origin/main`.

## 1) Rutas legales: comprobar, y restaurar solo si existían

Antes de crear nada, busca en `apps/web` (páginas, enlaces, `privacy`, `terms`, `legal` o similares) en el HEAD actual **y** en `origin/main` (también `git log` / `git ls-tree` si hace falta).

- Si las rutas existían en `origin/main` y se borraron en el rediseño, restáuralas **tal cual** desde `origin/main` (`git checkout origin/main -- <rutas>`).
- Si no existían en `origin/main` (pista a verificar: el footer antiguo en `sections.tsx` (`MarketingFooter`) enlazaba Producto, Precios, FAQ y Soporte por mailto, **no** Privacy/Terms, y no hay `app/**/privacy` ni `app/**/terms` en main), **no inventes** una política de privacidad ni unos términos de uso que parezcan vigentes. En ese caso:
  - Crea rutas mínimas `/privacy` y `/terms` (por ejemplo bajo el grupo `(marketing)` para heredar el layout/paleta de la landing) con un holding corto y honesto (título Privacy / Terms, una frase de que el texto legal se publicará aquí, y el correo de `BRAND_SUPPORT_EMAIL` importado de `brand.ts`). No fabrices cláusulas legales.
  - Documéntalo en el cuerpo del PR: no había páginas que restaurar.

## 2) Footer mínimo al estilo del brief

Vuelve a poner en la landing un **footer mínimo**, coherente con el brief de k (`/workspace/screenshots/k-refs/catchr-brief-2026-11-16.md`):

- Separador horizontal fino (`border` / `rgba(255,255,255,0.12)`).
- Texto pequeño y ligero, paleta de la landing (`#080808` de fondo, texto `#929292` / `#F5F5F5`).
- **Sin lima** salvo en el hover de los enlaces si encaja de forma muy discreta (no un CTA lima).
- Enlaces **Privacy** y **Terms** a las rutas de verdad (`/privacy`, `/terms`, o las que hubiera si restauraste otras).
- Puede llevar `©` y el año junto a `BRAND_NAME` importado de `@/lib/brand` (el año, el actual). **No modifiques `brand.ts`.**
- El footer del CTA final ya tiene Support por mailto, `© 2026 {BRAND_NAME}` y la línea de precios. No dupliques de forma tosca: o bien mueves el copyright/support al footer nuevo y dejas en el CTA solo la línea de precios, o integras Privacy/Terms ahí con el mismo estilo mínimo, siempre con un `<footer>` semántico. La línea de precios **no se toca** (Starter $49/mo, Pro $499/mo, USD).
- El footer debe verse también en las páginas legales (si comparten el layout de marketing, un solo sitio basta).
- Copy del footer en inglés, como el resto de la landing. No reintroduzcas FAQ, marquee, ni el `MarketingFooter` antiguo con anclas a `#faq`.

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

Commits pequeños. `git push` normal a `origin feat/ui-amicro` (sin force). Actualiza el cuerpo del PR #47 con `gh pr edit` (qué rutas legales hay, si se restauraron o se crearon de nuevo, y la verificación). No mergees.

Al final resume: SHA de HEAD, URL del PR, rutas legales que existen (y si venían de main o son nuevas), y resultado de tsc/vitest/lint/build.
