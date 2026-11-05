# 01 — Redirect post-OAuth y middleware alineados con el App Router real

## Contexto
La UI vive bajo `src/app/(app)/` (`/ads`, `/shopify`, …). No existe `/dashboard`.
Tras OAuth, `callback` redirige a `${SHOPIFY_APP_URL}/dashboard?shop=…` → 404.
El middleware (copiado del Backend) solo protege `/dashboard` y `/settings`, y manda a `/dashboard` tras login; el login del Frontend apunta a `/ads`.

## Archivos a tocar
- `apps/web/src/app/api/shopify/callback/route.ts` (redirect → `/shopify?shop=…`)
- `apps/web/src/lib/supabase/middleware.ts` (protectedPaths + redirect post-login)
- `apps/web/src/middleware.ts` solo si el matcher necesita ajuste
- Opcional doc: una línea en `docs/specs/shopify-roas.md` / `docs/CONTRACTS.md` si menciona `/dashboard`

## Criterios de aceptación
1. Tras OAuth exitoso, el navegador acaba en `/shopify?shop=<dominio>` (ruta existente).
2. Rutas `(app)` relevantes (`/ads`, `/shopify`, `/products`, `/collections`, `/generator`, `/billing`, `/settings` si aplica) exigen sesión; sin sesión → `/login?next=…`.
3. Usuario ya logueado que visita `/login` → redirect a `/ads` (home actual), no a `/dashboard`.
4. `npm run typecheck && npm test` en `apps/web` en verde.

## Comandos de verificación
```bash
cd apps/web && npm run typecheck && npm test
# Manual: grep redirect
rg -n "dashboard" src/app/api/shopify src/lib/supabase/middleware.ts
```

## Fuera de alcance
- UI completa de stats, Meta/TikTok, `write_products`.
- Cambiar el diseño del AppShell.
- No imprimir secrets.
