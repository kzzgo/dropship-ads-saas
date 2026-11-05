# 03 — Unificar helpers de token y endurecer OAuth callback

## Contexto
Existen dos módulos equivalentes: `token-crypto.ts` (usado por callback/stats) y `token-store.ts` (sin imports; incluye `NULL_TOKEN_COLUMNS`).
El callback confía en `state` embebido (`nonce.userId`) sin revalidar la sesión cookie actual, y el `upsert` es `onConflict: shop_domain` sin garantizar que no se reasigne la tienda a otro `user_id`.

## Archivos a tocar
- `apps/web/src/lib/shopify/token-store.ts` y/o `token-crypto.ts` → **dejar uno solo** (preferir el nombre que use el Backend en docs; actualizar imports)
- `apps/web/src/lib/shopify/webhook-handler.ts` (usar helper de columnas null al uninstall)
- `apps/web/src/app/api/shopify/callback/route.ts`
- `apps/web/src/app/api/shopify/stats/route.ts` (imports)
- Tests si hay cobertura nueva de ownership (opcional, vitest)

## Criterios de aceptación
1. Un único módulo de encrypt/decrypt de token Shopify; el otro eliminado.
2. Callback: `getUserIdFromRequest()` debe coincidir con el `userId` del `state`; si no → **403** (ver `docs/specs/shopify-roas.md` / CONTRACTS).
3. Upsert: si ya existe fila con ese `shop_domain` y `user_id` distinto y está instalada → 409 (o política documentada); no “robar” tiendas en silencio.
4. `app/uninstalled` sigue poniendo ciphertext/iv a null + `uninstalled_at`.
5. `npm run typecheck && npm test` verde.

## Comandos de verificación
```bash
cd apps/web && npm run typecheck && npm test
rg -n "token-crypto|token-store|encryptAccessToken|encryptTokenColumns" src
```

## Fuera de alcance
- Meta/TikTok, write_products, UI.
- No loguear access tokens ni secrets.
