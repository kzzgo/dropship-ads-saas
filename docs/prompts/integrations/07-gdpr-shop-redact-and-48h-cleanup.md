# 07 — GDPR `shop/redact` y limpieza 48h tras uninstall

## Contexto
Shopify envía `shop/redact` ~48h después de uninstall. El handler actual ya hace `DELETE` de `shopify_stores` al recibir el webhook (correcto).
Falta: (a) tests/verificación de que el delete ocurre y no deja ciphertext; (b) red de seguridad si el webhook no llega: job/cron que borre (o anonimice) filas con `uninstalled_at` ≥ 48h.
`customers/*` en fase 1 solo ACK (no persistimos PII de clientes).

## Archivos a tocar
- `apps/web/src/lib/shopify/webhook-handler.ts`
- Rutas bajo `apps/web/src/app/api/shopify/webhooks/**`
- Opcional: `apps/web/src/app/api/cron/shopify-gdpr-cleanup/route.ts` (protegida por `CRON_SECRET`) **o** worker/`jobs` según ARCHITECTURE
- `docs/specs/shopify-roas.md` (marcar criterio GDPR cuando esté cubierto)
- Tests: HMAC + efecto delete/null con supabase mockeado si es viable

## Criterios de aceptación
1. `shop/redact` con HMAC válido → 200 y fila de esa `shop_domain` eliminada.
2. HMAC inválido → 401 en los 4 webhooks.
3. `app/uninstalled` no borra la fila; solo nullifica token + `uninstalled_at`.
4. Existe mecanismo (cron o job) que, ≥48h después de `uninstalled_at`, elimina la fila si aún existe (idempotente).
5. Sin PII de clientes en logs; no imprimir secrets.
6. `npm run typecheck && npm test` verde.

## Comandos de verificación
```bash
cd apps/web && npm run typecheck && npm test
rg -n "shop_redact|uninstalled_at|48" src/lib/shopify src/app/api
```

## Fuera de alcance
- Export completo `customers/data_request` con pedidos (no guardamos PII).
- Meta/TikTok, write_products.
