# INT-A (P1) — OAuth, middleware, migración, tokens

**No explores fuera de los archivos listados.** Specs de apoyo: `docs/CONTRACTS.md`, `docs/specs/shopify-roas.md`. Fuera de alcance: stats UI, Meta/TikTok, `write_products`, GDPR 48h (fase 2), no imprimir secrets.

## Contexto
Post-OAuth redirige a `/dashboard` (no existe; UI = `/shopify`). Middleware protege `/dashboard`/`/settings` y manda post-login a `/dashboard`; el FE usa `(app)/ads`, `/shopify`, etc. Migración `0004` FK→`auth.users` + `set_updated_at` (el monorepo usa `profiles` + `handle_updated_at`). Duplicados `token-crypto.ts` / `token-store.ts`. Callback no revalida sesión vs `state`; upsert `onConflict: shop_domain` puede reasignar tienda.

## Archivos
- `apps/web/src/app/api/shopify/callback/route.ts`
- `apps/web/src/app/api/shopify/install/route.ts` (solo si toca state/sesión)
- `apps/web/src/app/api/shopify/stats/route.ts` (solo imports del helper unificado)
- `apps/web/src/lib/supabase/middleware.ts`
- `apps/web/src/middleware.ts` (solo si el matcher lo exige)
- `apps/web/src/lib/shopify/token-crypto.ts` y `token-store.ts` → **un solo módulo**; borrar el otro
- `apps/web/src/lib/shopify/webhook-handler.ts` (null columns vía helper único)
- Migración: **nueva** `supabase/migrations/<NNNN>_shopify_stores_align.sql` con el siguiente número libre (0006 si no existe ya) (CONTRIBUTING: no editar 0004 si pudo aplicarse). Alinear `supabase/schema.sql` al resultado.
- Nada más.

## Hacer
1. Redirect OAuth → `/shopify?shop=…`.
2. Middleware: proteger rutas `(app)` reales; login con sesión → `/ads` (no `/dashboard`).
3. Callback: `getUserIdFromRequest()` === userId del `state` → si no, **403**.
4. Upsert: no mover `shop_domain` a otro `user_id` si ya hay instalación activa → **409**.
5. Unificar encrypt/decrypt token Shopify; uninstall nullifica ciphertext/iv.
6. `0006`: `user_id` → `profiles(id)`; trigger con `handle_updated_at()`; eliminar uso de `set_updated_at` para esta tabla.

## Aceptación
- OAuth termina en `/shopify?shop=…`.
- Sin sesión en `/shopify` (y resto `(app)`) → `/login?next=…`; login logueado → `/ads`.
- Sesión≠state → 403; reasignación de tienda → 409.
- Un solo helper de token; FK/trigger alineados vía 0006 + schema.
- `cd apps/web && npm run typecheck && npm test` verde.

## Verificar
```bash
cd apps/web && npm run typecheck && npm test
rg -n "dashboard|token-crypto|token-store|set_updated_at|auth\\.users" \
  src/app/api/shopify src/lib/shopify src/lib/supabase/middleware.ts \
  ../../supabase/migrations/0006_shopify_stores_align.sql ../../supabase/schema.sql
```
