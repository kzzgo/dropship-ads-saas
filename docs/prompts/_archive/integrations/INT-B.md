# INT-B (P1) — Contrato stats, UI `/shopify`, errores

**No explores fuera de los archivos listados.** Fuente de verdad: `docs/CONTRACTS.md` (campo **`currency`**, no `currencyCode`). Fuera de alcance: Meta/TikTok/ROAS, `write_products`, GDPR 48h, Partner/Vercel (ver specs), no imprimir secrets.

## Contexto
API `StoreStats` usa `currencyCode`; CONTRACTS exige `currency`. FE: tipo mock ROAS + `lib/data/shopify.ts` mocks; `/shopify` = EmptyState. Stats suele devolver 500 genérico; falta marcar reauth si Admin API → 401.

## Archivos
- `docs/CONTRACTS.md` (solo aclarar shape si hace falta; **no** cambiar `currency` → otro nombre)
- `apps/web/src/lib/shopify/stats.ts` (serializar/adaptar al contrato CONTRACTS)
- `apps/web/src/app/api/shopify/stats/route.ts`
- `apps/web/src/lib/shopify/graphql.ts` (solo detección 401 token)
- `apps/web/src/types/index.ts` (tipo fase 1 alineado al contrato; no mezclar ROAS)
- `apps/web/src/lib/data/shopify.ts` (fetch real con cookies; sin mocks)
- `apps/web/src/app/(app)/shopify/page.tsx` (CTA install + stats 7d/30d)
- Opcional barato: rate limit in-memory en stats (si >15 líneas de lógica, omitir)
- `apps/web/tests/stats.test.ts` si el rename rompe tests
- Nada más (`lib/mocks/shopify.ts` solo dejar de usarlo en este path)

## Hacer
1. Respuesta JSON de `/api/shopify/stats` = CONTRACTS: `{ range, currency, totalSales, orderCount, aov, topProducts[] }` (+ `shop`/`from`/`to` solo si ya están y no rompen el contrato; documenta en CONTRACTS si los mantienes).
2. Renombrar salida `currencyCode` → `currency` en API (adaptar API a CONTRACTS).
3. Tipar FE al mismo shape; `getShopifyStats(shop, range)` llama a la API real.
4. UI `/shopify`: shop input/CTA → `/api/shopify/install?shop=…`; mostrar métricas o estados 401/404/409.
5. Errores: 401 sin sesión; 400 shop/range; 404 ajena; 409 desinstalada; Admin 401 → null token + `uninstalled_at` + 409 `{ code: "shopify_reauth_required" }`; 502 proveedor; sin secretos en body.
6. Rate limit solo si es trivial (p.ej. Map user→timestamps); si no, skip.

## Aceptación
- CONTRACTS ↔ API ↔ tipos FE idénticos en campos fase 1.
- `/shopify` sin mocks; stats reales o error claro.
- Reauth 401 Shopify → 409 + fila marcada.
- `cd apps/web && npm run typecheck && npm test` verde.

## Verificar
```bash
cd apps/web && npm run typecheck && npm test
rg -n "currencyCode|currency|ShopifyStats|StoreStats|shopify_reauth|getShopifyStats" \
  src/lib/shopify/stats.ts src/app/api/shopify/stats src/types src/lib/data/shopify.ts \
  src/app/\(app\)/shopify ../../docs/CONTRACTS.md
```
