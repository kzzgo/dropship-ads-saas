# Contratos entre módulos

## Cifrado (único: `apps/web/src/lib/crypto.ts`, Backend)
AES-256-GCM. `ENCRYPTION_KEY` = 32 bytes base64 (v1), rotación con `ENCRYPTION_KEY_V{n}` + `ENCRYPTION_KEY_VERSION`. Columnas: `*_ciphertext bytea` (body‖tag 16 B), `*_iv bytea` (12 B), `key_version int`. Equivalente Python documentado en el propio archivo (workers). Usado por `user_api_keys` y `shopify_stores`.

## Sesión
`@supabase/ssr` con cookies (`lib/supabase/server.ts#createClient`); `createServiceClient()` solo en servidor. API routes resuelven usuario con `getUserIdFromRequest()`.

## Cola de jobs
`scrape_jobs` (Data): estados `pending|running|done|failed`, claim `FOR UPDATE SKIP LOCKED` ordenado por `priority desc, created_at`; `countries text[]` vacío ⇒ ES,GB,FR,DE,IT. `jobs` (0001) queda para jobs genéricos (sync spend, etc.).

## Ads (Data → Web)
`ads.id bigint`; campos clave: `platform, ad_archive_id, page_id, advertiser, days_active, variants_count, creative_hash, eu_total_reach, countries[], media_urls[], landing_url`. Score: `ad_scores(version, score_total 0–100)`.
Lectura en la app: **Server Components** con supabase-js + RLS sobre el catálogo (no hay `/api/ads/search` ni `/api/jobs/:id`). Forma tipada en `apps/web/src/types` / `lib/data/ads.ts`. Ingesta y jobs: solo worker (`scrape_jobs`).

## Shopify
`shopify_stores(user_id, shop_domain, access_token_ciphertext, access_token_iv, key_version, scopes, uninstalled_at)`; scopes `read_products,read_orders`; Admin API `2026-10`. `/api/shopify/stats` → `{range, currency, totalSales, orderCount, aov, topProducts[]}` (ver `lib/shopify/stats.ts`); además incluye `shop`, `from`, `to` (ISO). `topProducts[]` = `{productId,title,quantity,revenue}`. Errores stats: `400` shop/range · `401` · `404` tienda ajena/inexistente · `409` desinstalada o `{code:"shopify_reauth_required"}` (Admin API 401) · `429` rate limit · `502` proveedor.

## Generador
Rutas reales: `GET/POST /api/generator/presets`, `POST /api/generator/runs {presetId, kind: "static"|"video", input: {product_url?: http(s), format: "1:1"|"3:4"|"9:16", ...variables}}` → `{id, status}` (`400 validation_failed` con `fields`; `format` también fija `aspect_ratio`; se guarda en `generations.input` jsonb), `GET /api/generator/runs/:id`, `POST /api/generator/webhooks/kie`. Estados en `lib/ai/types.ts`. Storage: `generations/{user_id}/{run_id}/...`.

## Errores HTTP comunes
Shape de error de la API (`lib/server/api-error.ts`): `{ error, code, requestId, fields? }` — `error` = mensaje genérico en español, `code` estable (`unauthorized`, `invalid_json`, `validation_failed`, `invalid_shop`, `missing_keys`, `not_found`, `store_unavailable`, `shopify_reauth_required`, `username_taken`, `rate_limited`, `internal_error`, `provider_error`), `requestId` para soporte (cabecera `x-request-id` o generado), `fields?` = `{campo: mensaje}` solo en `400 validation_failed`. Nunca incluye detalle interno (va al log, saneado). `generations.error` guarda un código (`launch_failed`, `provider_failed`, `invalid_claude_key`, `invalid_kie_key`, …); el cliente lo traduce con `lib/ai/error-codes.ts`. `GET /api/generator/runs/:id` puede devolver `200 {generation, sync_error:"sync_failed", requestId}`. Logs: `LOG_HASH_SALT` obligatoria en producción.

`401` sin sesión · `402 {code:"quota_exceeded"}` · `403` sin permiso · `409` integración desinstalada · `400 validation_failed` validación (no se usa 422) · `502 provider_error` proveedor externo (p. ej. fallo del token exchange de Shopify o `/api/shopify/stats`).
