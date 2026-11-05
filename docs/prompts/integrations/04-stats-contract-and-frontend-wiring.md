# 04 — Contrato canónico de `/api/shopify/stats` y cableado Frontend

## Contexto
`StoreStats` en `lib/shopify/stats.ts` devuelve `{ shop, range, from, to, currencyCode, totalSales, orderCount, aov, topProducts[{productId,title,quantity,revenue}] }`.
`docs/CONTRACTS.md` dice `currency` (no `currencyCode`).
El Frontend usa `types.ShopifyStats` (ROAS mock: `revenue30d`, `roas`, `daily[]…`) y `lib/data/shopify.ts` → mocks; la página `/shopify` es un `EmptyState`.

## Archivos a tocar
- `docs/CONTRACTS.md` (sección Shopify: alinear nombres de campos con la API real de fase 1)
- `apps/web/src/lib/shopify/stats.ts` y `apps/web/src/app/api/shopify/stats/route.ts` solo si se decide renombrar `currencyCode` → `currency` (preferible estabilizar un contrato y actualizar el otro lado)
- `apps/web/src/types/index.ts` (tipo fase 1 separado del mock ROAS, p.ej. `ShopifyStoreStats`)
- `apps/web/src/lib/data/shopify.ts` (fetch a `/api/shopify/stats` con cookies; sin mocks)
- `apps/web/src/app/(app)/shopify/page.tsx` (conectar tienda + mostrar stats 7d/30d)
- Opcional: `GET /api/shopify/stores` (lista tiendas del usuario vía service role o vista pública) si la UI lo necesita
- Actualizar/retirar uso de `lib/mocks/shopify.ts` para esta página (el mock ROAS puede quedar para fase 2)

## Criterios de aceptación
1. Un único contrato documentado en CONTRACTS y tipado en TS; Frontend y API coinciden campo a campo.
2. `/shopify` muestra CTA de install (`/api/shopify/install?shop=…`) y, con tienda conectada, stats reales (o estado vacío/error claro: 401/404/409).
3. No se usan mocks en el path de datos de fase 1.
4. Sin campos Meta/ROAS en este contrato de fase 1.
5. `npm run typecheck && npm test` verde.

## Comandos de verificación
```bash
cd apps/web && npm run typecheck && npm test
rg -n "ShopifyStats|StoreStats|getShopifyStats|currencyCode" src docs/CONTRACTS.md
```

## Fuera de alcance
- Charts ROAS, spend Meta/TikTok, write_products.
- No imprimir secrets ni tokens.
